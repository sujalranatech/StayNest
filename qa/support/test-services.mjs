import crypto from 'node:crypto';
import { AppError } from '../../server/domain.js';
export const QA_ADMIN = { email: 'qa-admin@example.invalid', password: 'QA-only-admin-password-2026' };
export const QA_GUEST = { firstName: 'QA', lastName: 'Traveler', email: 'qa-guest@example.invalid', phone: '+919000000001', password: 'QA-only-guest-password-2026', gender: 'Other' };
export function testConfig(mode = 'pay_at_property') {
  return { production: false, origin: 'http://127.0.0.1:5173', authSecret: 'QA-ONLY-SESSION-SECRET-DO-NOT-DEPLOY-123456', paymentMode: mode, razorpayKeyId: 'rzp_test_QA_SIMULATION', razorpayKeySecret: 'QA-ONLY-PAYMENT-SECRET', webhookSecret: 'QA-ONLY-WEBHOOK-SECRET', resendKey: '', emailFrom: '', adminEmail: QA_ADMIN.email, adminPassword: QA_ADMIN.password, adminName: 'QA Manager' };
}
export function fakePayments(config) {
  const orders = new Map(), payments = new Map(), refunds = new Map();
  const flags = { failOrders: false, failRefunds: false, refundStatus: 'pending' };
  return {
    orders, payments, refunds, flags,
    async createOrder(booking) { if (flags.failOrders) throw new AppError(502, 'QA provider unavailable.'); const order = { id: `order_qa_${orders.size + 1}`, amount: booking.amountPaise, currency: booking.currency, receipt: booking.ref }; orders.set(order.id, order); return structuredClone(order); },
    async getPayment(id) { if (!payments.has(id)) throw new AppError(404, 'QA payment not found.'); return structuredClone(payments.get(id)); },
    async listPayments(orderId) { return { items: [...payments.values()].filter(p => p.order_id === orderId).map(p => structuredClone(p)) }; },
    complete(orderId, overrides = {}) {
      const order = orders.get(orderId); if (!order) throw Error('QA order missing');
      const id = `pay_qa_${payments.size + 1}`;
      payments.set(id, { id, order_id: orderId, amount: order.amount, currency: order.currency, status: 'captured', captured: true, ...overrides });
      return { razorpay_order_id: orderId, razorpay_payment_id: id, razorpay_signature: crypto.createHmac('sha256', config.razorpayKeySecret).update(`${orderId}|${id}`).digest('hex') };
    },
    async refund(booking) {
      if (flags.failRefunds) throw new AppError(502, 'QA refund request timed out.');
      const previous = [...refunds.values()].find(r => r.payment_id === booking.paymentId);
      if (previous) return structuredClone(previous);
      const refund = { id: `rfnd_qa_${refunds.size + 1}`, payment_id: booking.paymentId, amount: booking.amountPaise, status: flags.refundStatus };
      refunds.set(refund.id, refund); return structuredClone(refund);
    },
    async getRefund(paymentId, id) { const refund = refunds.get(id); if (!refund || refund.payment_id !== paymentId) throw Error('QA refund missing'); return structuredClone(refund); },
  };
}
export function fakeMailer(enabled = true) {
  const sent = new Map(), flags = { fail: false };
  return { enabled, sent, flags, async send(booking) { if (flags.fail) throw Error('QA email service unavailable'); sent.set(booking.ref, structuredClone(booking)); return { sent: true }; } };
}
export class TestClient {
  constructor(base) { this.base = base; this.cookies = new Map(); }
  async request(path, method = 'GET', body, headers = {}) {
    const response = await fetch(this.base + path, { method, headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'Nivasa', Cookie: [...this.cookies].map(([name, value]) => `${name}=${value}`).join('; '), ...headers }, ...(method === 'GET' ? {} : { body: JSON.stringify(body || {}) }) });
    for (const cookie of response.headers.getSetCookie()) {
      const [name, value] = cookie.split(';')[0].split('=');
      if (!value) this.cookies.delete(name); else this.cookies.set(name, value);
    }
    return { status: response.status, body: await response.json(), headers: response.headers };
  }
}
