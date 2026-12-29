import fs from 'node:fs';
import path from 'node:path';
import nodemailer from 'nodemailer';
import { AppError } from './domain.js';
import { buildInquiryEmails } from './email-templates.js';

export function createPaymentProvider(config, request = fetch) {
  async function api(path, options = {}) {
    if (!config.razorpayKeyId || !config.razorpayKeySecret) throw new AppError(503, 'Online payments are not available. No payment has been taken.');
    let response;
    try {
      response = await request(`https://api.razorpay.com/v1${path}`, {
        ...options,
        headers: { Authorization: `Basic ${Buffer.from(`${config.razorpayKeyId}:${config.razorpayKeySecret}`).toString('base64')}`, 'Content-Type': 'application/json', ...options.headers },
        signal: AbortSignal.timeout(12000),
      });
    } catch { throw new AppError(502, 'Payment service could not be reached. Please check the booking status before retrying.'); }
    if (!response.ok) throw new AppError(502, 'Payment service could not complete the request. Please retry from My Bookings.');
    return response.json();
  }
  return {
    createOrder: booking => api('/orders', { method: 'POST', body: JSON.stringify({ amount: booking.amountPaise, currency: booking.currency, receipt: booking.ref, notes: { booking_ref: booking.ref } }) }),
    getPayment: id => api(`/payments/${encodeURIComponent(id)}`),
    listPayments: orderId => api(`/orders/${encodeURIComponent(orderId)}/payments`),
    refund: booking => api(`/payments/${encodeURIComponent(booking.paymentId)}/refund`, { method: 'POST', headers: { 'X-Refund-Idempotency': `refund-${booking.ref}` }, body: JSON.stringify({ amount: booking.amountPaise, speed: 'normal', receipt: `refund-${booking.ref}`, notes: { booking_ref: booking.ref } }) }),
    getRefund: (paymentId, refundId) => api(`/payments/${encodeURIComponent(paymentId)}/refunds/${encodeURIComponent(refundId)}`),
  };
}
export function createMailer(config, request = fetch) {
  const hasSmtp = Boolean(config.smtpUser && config.smtpPass);
  const hasResend = Boolean(config.resendKey && config.emailFrom);
  const transporter = hasSmtp
    ? nodemailer.createTransport({
        host: config.smtpHost || 'smtp.gmail.com',
        port: Number(config.smtpPort || 587),
        secure: Boolean(config.smtpSecure),
        auth: {
          user: config.smtpUser,
          pass: config.smtpPass,
        },
      })
    : null;

  return {
    enabled: hasSmtp || hasResend,
    async send(booking) {
      if (!hasSmtp && !hasResend) return { sent: false, disabled: true };
      const from = config.emailFrom || config.smtpUser || 'Nivasa Concierge <concierge@nivasa.com>';
      const siteUrl = config.origin || 'https://stay-nest-psi-navy.vercel.app';
      const logoFile = path.resolve(process.cwd(), 'public', 'assets', 'staynest', 'logo-mark.png');
      const hasInlineLogo = Boolean(transporter && fs.existsSync(logoFile));
      const logoSrc = hasInlineLogo ? 'cid:nivasa-logo' : `${siteUrl.replace(/\/+$/, '')}/assets/staynest/logo-mark.png`;
      const attachments = hasInlineLogo
        ? [{ filename: 'nivasa-logo.png', path: logoFile, cid: 'nivasa-logo' }]
        : [];

      const { guestSubject, guestHtml, adminSubject, adminHtml } = buildInquiryEmails(booking, {
        logoSrc,
        siteUrl,
      });

      if (transporter) {
        const guestInfo = await transporter.sendMail({
          from,
          to: booking.userEmail,
          subject: guestSubject,
          html: guestHtml,
          attachments,
        });
        if (config.adminEmail) {
          await transporter
            .sendMail({
              from,
              to: config.adminEmail,
              replyTo: booking.userEmail,
              subject: adminSubject,
              html: adminHtml,
              attachments,
            })
            .catch(() => {});
        }
        return { sent: true, id: guestInfo.messageId };
      }

      if (!hasResend) return { sent: false, disabled: true };
      const response = await request('https://api.resend.com/emails', {
        method: 'POST',
        signal: AbortSignal.timeout(10000),
        headers: {
          Authorization: `Bearer ${config.resendKey}`,
          'Content-Type': 'application/json',
          'Idempotency-Key': `booking-confirmation-${booking.ref}`,
        },
        body: JSON.stringify({ from, to: [booking.userEmail], subject: guestSubject, html: guestHtml }),
      });
      if (!response.ok) throw new AppError(502, 'Email delivery is pending. Your inquiry has been saved.');
      return { sent: true, id: (await response.json()).id };
    },
  };
}
