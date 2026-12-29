import { AppError } from './domain.js';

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
function escapeHtml(value) { return String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]); }
export function createMailer(config, request = fetch) {
  return {
    enabled: Boolean(config.resendKey && config.emailFrom),
    async send(booking) {
      if (!config.resendKey || !config.emailFrom) return { sent: false, disabled: true };
      const response = await request('https://api.resend.com/emails', {
        method: 'POST', signal: AbortSignal.timeout(10000),
        headers: { Authorization: `Bearer ${config.resendKey}`, 'Content-Type': 'application/json', 'Idempotency-Key': `booking-confirmation-${booking.ref}` },
        body: JSON.stringify({ from: config.emailFrom, to: [booking.userEmail], subject: `Nivasa reservation ${booking.ref}`, html: `<h2>Reservation confirmed</h2><p>Dear ${escapeHtml(booking.guest.name)},</p><p>Your reservation <strong>${escapeHtml(booking.ref)}</strong> at ${escapeHtml(booking.hotelName)} is confirmed.</p><p>${escapeHtml(booking.room)} · ${booking.roomsCount} room(s) · ${escapeHtml(booking.checkIn)} to ${escapeHtml(booking.checkOut)}</p><p>Total including taxes: INR ${booking.total.toFixed(2)}. Payment: ${escapeHtml(booking.paymentStatus)}${booking.paymentStatus === 'Unpaid' ? ' — please pay at the property.' : '.'}</p><p>${escapeHtml(booking.cancellationPolicy)}</p><p>View your reservation in My Bookings on the Nivasa website.</p>` }),
      });
      if (!response.ok) throw new AppError(502, 'Email delivery is pending. Your reservation remains confirmed in My Bookings.');
      return { sent: true, id: (await response.json()).id };
    },
  };
}
