import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { test } from 'node:test';
import { createApp } from '../server/app.js';
import { createMailer, createPaymentProvider } from '../server/providers.js';
import { loadCatalog } from './support/catalog.mjs';
import { createMemoryRepository } from './support/memory-repository.mjs';
import { fakeMailer, fakePayments, QA_ADMIN, QA_GUEST, TestClient, testConfig } from './support/test-services.mjs';

async function setup(t, options = {}) {
  const state = options.state === null ? null : await loadCatalog();
  if (state && options.units) state.roomUnits = state.roomUnits.filter(u => u.slug === state.rooms[0].slug).slice(0, options.units);
  const repo = createMemoryRepository(state), config = { ...testConfig(options.mode), ...options.config };
  const payments = fakePayments(config), mailer = fakeMailer(options.email !== false);
  const clock = { value: new Date('2030-01-01T00:00:00Z') };
  const app = createApp({ repo, config, payments, mailer, now: () => clock.value });
  const server = app.listen(0, '127.0.0.1'); await new Promise(resolve => server.once('listening', resolve));
  t.after(() => new Promise(resolve => { server.closeAllConnections(); server.close(resolve); }));
  const base = `http://127.0.0.1:${server.address().port}`;
  const guest = new TestClient(base), admin = new TestClient(base), anonymous = new TestClient(base);
  const register = async (client = guest, details = QA_GUEST) => { const r = await client.request('/api/auth/register', 'POST', details); assert.equal(r.status, 201, r.body.error); return r; };
  const loginAdmin = async () => { const r = await admin.request('/api/admin/login', 'POST', QA_ADMIN); assert.equal(r.status, 200, r.body.error); return r; };
  const payload = { hotelName: state?.hotels[0].name, roomName: state?.rooms[0].name, checkIn: '2030-01-10', checkOut: '2030-01-12', roomsCount: 1 };
  const reserve = (client = guest, extra = {}, key = crypto.randomUUID()) => client.request('/api/reservations', 'POST', { ...payload, ...extra }, { 'Idempotency-Key': key });
  const online = async () => {
    const reservation = await reserve(); assert.equal(reservation.status, 201, reservation.body.error);
    const ref = reservation.body.reservation.ref;
    const order = await guest.request('/api/payments/create-order', 'POST', { ref }); assert.equal(order.status, 200, order.body.error);
    return { ref, order: order.body, payment: payments.complete(order.body.orderId) };
  };
  return { repo, config, payments, mailer, clock, base, guest, admin, anonymous, state, payload, register, loginAdmin, reserve, online };
}

test('readiness requires both configured administration and real bookable inventory', async t => {
  const c = await setup(t);
  assert.equal((await c.anonymous.request('/api/ready')).status, 200);
  const state = await c.repo.getState();
  await c.repo.saveState({ roomUnits: [] }, state.revision);
  const result = await c.anonymous.request('/api/ready');
  assert.equal(result.status, 503); assert.equal(result.body.ready, false);
});

test('price changes require the guest to review the latest total before reserving', async t => {
  const c = await setup(t); await c.register();
  assert.equal((await c.reserve(c.guest, { expectedTotal: 1 })).status, 409);
  assert.equal((await c.repo.listReservations()).length, 0);
});

test('registration cannot replace an existing account password', async t => {
  const c = await setup(t); const first = await c.register();
  const hash = (await c.repo.getUser(QA_GUEST.email)).passwordHash;
  const duplicate = await c.guest.request('/api/auth/register', 'POST', { ...QA_GUEST, password: 'Another-QA-password-2026' });
  assert.equal(duplicate.status, 409); assert.ok(hash === (await c.repo.getUser(QA_GUEST.email)).passwordHash);
  assert.equal((await c.guest.request('/api/auth/login', 'POST', { email: QA_GUEST.email, password: QA_GUEST.password })).status, 200);
  assert.ok(!('token' in first.body)); assert.ok(!('passwordHash' in first.body.user));
  const cookie = first.headers.getSetCookie().join(';'); assert.match(cookie, /HttpOnly/); assert.match(cookie, /SameSite=Lax/i);
});
test('registration and profile validation reject invalid/weak account details', async t => {
  const c = await setup(t);
  assert.equal((await c.guest.request('/api/auth/register', 'POST', { ...QA_GUEST, password: 'short' })).status, 400);
  assert.equal((await c.guest.request('/api/auth/register', 'POST', { ...QA_GUEST, email: { $ne: null } })).status, 400);
  await c.register();
  assert.equal((await c.guest.request('/api/auth/profile', 'PUT', { ...QA_GUEST, email: 'other@example.invalid' })).status, 400);
  assert.equal((await c.guest.request('/api/auth/profile', 'PUT', { ...QA_GUEST, email: { $ne: null } })).status, 400);
  const result = await c.guest.request('/api/auth/profile', 'PUT', { ...QA_GUEST, firstName: 'Updated' });
  assert.equal(result.status, 200); assert.equal(result.body.user.firstName, 'Updated');
});
test('CMS and reservation admin operations reject anonymous writes', async t => {
  const c = await setup(t);
  for (const [path, method] of [['/api/state', 'PUT'], ['/api/reservations/QA', 'PATCH'], ['/api/reservations/QA', 'DELETE']]) assert.equal((await c.anonymous.request(path, method)).status, 401);
});
test('anonymous bootstrap excludes private records and payment secrets', async t => {
  const c = await setup(t); await c.register(); await c.reserve();
  const raw = await c.repo.getState(); await c.repo.saveState({ settings: { ...raw.settings, razorpayKeySecret: 'QA-OLD-SECRET' } }, raw.revision);
  const result = await c.anonymous.request('/api/bootstrap'); assert.equal(result.status, 200);
  for (const key of ['users', 'guests', 'reservations', 'activity', 'notifications']) assert.ok(!(key in result.body.state), key);
  assert.ok(!JSON.stringify(result.body).includes(QA_GUEST.email)); assert.ok(!JSON.stringify(result.body).includes('QA-OLD-SECRET'));
});
test('initial database seeding requires admin authorization and cannot overwrite a catalog', async t => {
  const c = await setup(t, { state: null });
  assert.equal((await c.anonymous.request('/api/bootstrap/seed', 'POST', {})).status, 401);
  await c.loginAdmin(); const catalog = await loadCatalog();
  assert.equal((await c.admin.request('/api/bootstrap/seed', 'POST', catalog)).status, 201);
  assert.equal((await c.admin.request('/api/bootstrap/seed', 'POST', catalog)).status, 409);
});
test('pay-at-property reservation calculates totals and allocates every room', async t => {
  const c = await setup(t); await c.register();
  const r = await c.reserve(c.guest, { roomsCount: 2, discountCode: 'NIVASA10', total: 0, paymentStatus: 'Paid', status: 'Checked out' });
  assert.equal(r.status, 201, r.body.error); const booking = r.body.reservation;
  assert.equal(booking.status, 'Confirmed'); assert.equal(booking.paymentStatus, 'Unpaid'); assert.equal(booking.paymentMethod, 'Pay at property');
  assert.equal(booking.roomUnits.length, 2); assert.equal(new Set(booking.roomUnits).size, 2);
  const subtotal = c.state.rooms[0].price * 2 * 2, discount = subtotal * .1, taxes = Math.round((subtotal - discount) * 12) / 100;
  assert.equal(booking.subtotal, subtotal); assert.equal(booking.discountAmount, discount); assert.equal(booking.taxes, taxes); assert.equal(booking.total, subtotal - discount + taxes);
  assert.equal(c.repo.snapshot().locks.size, 4); assert.equal(c.mailer.sent.size, 1);
});
test('reservation payment and cancellation require ownership authorization', async t => {
  const c = await setup(t); await c.register(); const r = await c.reserve(); const ref = r.body.reservation.ref;
  const other = new TestClient(c.base); await c.register(other, { ...QA_GUEST, email: 'second@example.invalid' });
  for (const action of ['pay', 'cancel', 'email', 'reconcile']) {
    assert.equal((await c.anonymous.request(`/api/reservations/${ref}/${action}`, 'POST')).status, 401);
    assert.equal((await other.request(`/api/reservations/${ref}/${action}`, 'POST')).status, 404);
  }
  assert.equal((await other.request(`/api/reservations/${ref}`)).status, 404);
  assert.equal((await other.request('/api/reservations')).body.reservations.length, 0);
  assert.equal((await c.guest.request(`/api/reservations/${ref}/pay`, 'POST')).status, 410);
  assert.equal((await c.repo.getReservation(ref)).paymentStatus, 'Unpaid');
});
test('invalid dates, room counts, promo codes and unavailable units are rejected', async t => {
  const c = await setup(t); await c.register();
  for (const extra of [{ checkOut: '2029-01-01' }, { checkIn: '2030-99-99' }, { checkIn: '2030-01-01' }, { roomsCount: 5 }, { roomsCount: 1.5 }, { discountCode: 'INVALID' }]) assert.equal((await c.reserve(c.guest, extra)).status, 400);
  const revision = (await c.repo.getState()).revision;
  await c.repo.saveState({ roomUnits: c.state.roomUnits.map(u => ({ ...u, status: 'ooo' })) }, revision);
  assert.equal((await c.reserve()).status, 409); assert.equal(c.repo.snapshot().reservations.size, 0);
});
test('concurrent booking requests cannot oversell the same unit', async t => {
  const c = await setup(t, { units: 1 }); await c.register();
  const results = await Promise.all(Array.from({ length: 8 }, () => c.reserve()));
  assert.equal(results.filter(r => r.status === 201).length, 1); assert.equal(results.filter(r => r.status === 409).length, 7);
  assert.equal(c.repo.snapshot().reservations.size, 1); assert.equal(c.repo.snapshot().locks.size, 2);
});
test('booking retries are idempotent and do not duplicate confirmation email', async t => {
  const c = await setup(t); await c.register(); const key = crypto.randomUUID();
  const results = await Promise.all(Array.from({ length: 4 }, () => c.reserve(c.guest, {}, key)));
  assert.ok(results.every(r => r.status === 201)); assert.equal(new Set(results.map(r => r.body.reservation.ref)).size, 1);
  assert.equal(c.repo.snapshot().reservations.size, 1); assert.equal(c.mailer.sent.size, 1);
});
test('availability reflects multi-room reservations and cancellation releases all units', async t => {
  const c = await setup(t); await c.register(); const r = await c.reserve(c.guest, { roomsCount: 2 });
  const url = `/api/availability?checkIn=${c.payload.checkIn}&checkOut=${c.payload.checkOut}`;
  assert.equal((await c.anonymous.request(url)).body.availableByRoom[c.state.rooms[0].slug], 0);
  assert.equal((await c.guest.request(`/api/reservations/${r.body.reservation.ref}/cancel`, 'POST')).status, 200);
  assert.equal((await c.anonymous.request(url)).body.availableByRoom[c.state.rooms[0].slug], 2);
  assert.equal(c.repo.snapshot().locks.size, 0);
  assert.equal((await c.anonymous.request('/api/availability?checkIn=bad&checkOut=bad')).status, 400);
});
test('cancellation policy is enforced on the server', async t => {
  const c = await setup(t); await c.register(); await c.loginAdmin(); const r = await c.reserve();
  c.clock.value = new Date('2030-01-09T00:00:00Z');
  await c.guest.request('/api/auth/login', 'POST', { email: QA_GUEST.email, password: QA_GUEST.password });
  await c.loginAdmin();
  const url = `/api/reservations/${r.body.reservation.ref}/cancel`;
  assert.equal((await c.guest.request(url, 'POST')).status, 409); assert.equal((await c.admin.request(url, 'POST')).status, 200);
});
test('admin records property payments and actual cash refunds without false automatic refunds', async t => {
  const c = await setup(t); await c.register(); await c.loginAdmin(); const r = await c.reserve(); const ref = r.body.reservation.ref;
  const collect = `/api/admin/reservations/${ref}/collect`;
  assert.equal((await c.guest.request(collect, 'POST')).status, 401);
  assert.equal((await c.admin.request(collect, 'POST')).body.reservation.paymentStatus, 'Paid');
  assert.equal((await c.admin.request(collect, 'POST')).status, 409);
  const cancelled = await c.guest.request(`/api/reservations/${ref}/cancel`, 'POST');
  assert.equal(cancelled.body.reservation.refundStatus, 'Pending'); assert.equal(cancelled.body.reservation.paymentStatus, 'Paid');
  assert.equal(c.payments.refunds.size, 0);
  assert.equal((await c.admin.request(`/api/admin/reservations/${ref}/cash-refund`, 'POST', { note: 'QA cash handed back to guest' })).body.reservation.paymentStatus, 'Refunded');
});
test('unverified reviews are rejected and completed-stay reviews require moderation', async t => {
  const c = await setup(t); await c.register(); await c.loginAdmin(); const r = await c.reserve(); const ref = r.body.reservation.ref;
  const review = { reservationRef: ref, rating: 5, comment: 'A verified QA review.' };
  assert.equal((await c.anonymous.request('/api/reviews', 'POST', review)).status, 401);
  assert.equal((await c.guest.request('/api/reviews', 'POST', review)).status, 403);
  assert.equal((await c.admin.request(`/api/reservations/${ref}`, 'PATCH', { status: 'Checked in' })).status, 200);
  assert.equal((await c.admin.request(`/api/reservations/${ref}`, 'PATCH', { status: 'Checked out' })).status, 200);
  const result = await c.guest.request('/api/reviews', 'POST', review); assert.equal(result.status, 201); assert.equal(result.body.review.approved, false);
  assert.equal((await c.guest.request('/api/reviews', 'POST', review)).status, 409);
  assert.equal((await c.anonymous.request('/api/bootstrap')).body.state.reviews.length, 0);
});

test('checkout marks every allocated room dirty and releases its inventory locks atomically', async t => {
  const c = await setup(t); await c.register(); await c.loginAdmin();
  const r = await c.reserve(c.guest, { roomsCount: 2 }), ref = r.body.reservation.ref;
  assert.equal((await c.admin.request(`/api/reservations/${ref}`, 'PATCH', { status: 'Checked out' })).status, 409);
  assert.equal((await c.admin.request(`/api/reservations/${ref}`, 'PATCH', { status: 'Checked in' })).status, 200);
  c.repo.flags.failSave = true;
  assert.equal((await c.admin.request(`/api/reservations/${ref}`, 'PATCH', { status: 'Checked out' })).status, 503);
  assert.equal((await c.repo.getReservation(ref)).status, 'Checked in');
  c.repo.flags.failSave = false;
  assert.equal((await c.admin.request(`/api/reservations/${ref}`, 'PATCH', { status: 'Checked out' })).status, 200);
  const state = await c.repo.getState();
  assert.ok(state.roomUnits.filter(u => r.body.reservation.roomUnits.includes(u.number)).every(u => u.status === 'dirty'));
  assert.equal(c.repo.snapshot().locks.size, 0);
});
test('CMS saves persist, reject stale revisions and report backend failures', async t => {
  const c = await setup(t); await c.loginAdmin();
  const first = await c.admin.request('/api/state', 'PUT', { revision: 0, siteContent: { ...c.state.siteContent, aboutTitle: 'Published QA title' } });
  assert.equal(first.status, 200); assert.equal(first.body.revision, 1);
  assert.equal((await c.anonymous.request('/api/bootstrap')).body.state.siteContent.aboutTitle, 'Published QA title');
  assert.equal((await c.admin.request('/api/state', 'PUT', { revision: 0, siteContent: c.state.siteContent })).status, 409);
  c.repo.flags.failSave = true;
  assert.equal((await c.admin.request('/api/state', 'PUT', { revision: 1, siteContent: c.state.siteContent })).status, 503);
  assert.equal((await c.repo.getState()).siteContent.aboutTitle, 'Published QA title');
});
test('admin cannot overwrite payment state or remove a reserved unit', async t => {
  const c = await setup(t); await c.register(); await c.loginAdmin(); const r = await c.reserve(); const ref = r.body.reservation.ref;
  assert.equal((await c.admin.request(`/api/reservations/${ref}`, 'PATCH', { paymentStatus: 'Paid', total: 0 })).status, 400);
  assert.equal((await c.admin.request('/api/state', 'PUT', { revision: 0, roomUnits: [] })).status, 409);
  assert.equal((await c.admin.request(`/api/reservations/${ref}`, 'DELETE')).status, 405);
});
test('empty payment verification and unavailable online checkout never succeed', async t => {
  const c = await setup(t, { config: { razorpayKeyId: '', razorpayKeySecret: '' } }); await c.register(); const r = await c.reserve();
  assert.equal((await c.anonymous.request('/api/payments/verify', 'POST')).status, 401);
  const verified = await c.guest.request('/api/payments/verify', 'POST', { ref: r.body.reservation.ref }); assert.equal(verified.status, 400); assert.ok(!verified.body.verified);
  assert.equal((await c.guest.request('/api/payments/create-order', 'POST', { ref: r.body.reservation.ref })).status, 503);
  assert.equal((await c.repo.getReservation(r.body.reservation.ref)).paymentStatus, 'Unpaid');
});
test('Razorpay checkout uses a server order and captured payment verification', async t => {
  const c = await setup(t, { mode: 'razorpay' }); await c.register(); const { ref, order, payment } = await c.online();
  assert.equal(order.amount, Math.round((await c.repo.getReservation(ref)).total * 100));
  const result = await c.guest.request('/api/payments/verify', 'POST', { ref, ...payment });
  assert.equal(result.status, 200); assert.equal(result.body.verified, true); assert.equal(result.body.reservation.paymentStatus, 'Paid');
  assert.equal(c.mailer.sent.size, 1);
  const replay = await c.guest.request('/api/payments/verify', 'POST', { ref, ...payment }); assert.equal(replay.status, 200); assert.equal(c.mailer.sent.size, 1);
});
test('uncaptured, wrong-amount and mismatched payments cannot confirm a booking', async t => {
  const c = await setup(t, { mode: 'razorpay' }); await c.register(); const { ref, payment } = await c.online();
  assert.equal((await c.guest.request('/api/payments/verify', 'POST', { ref, ...payment, razorpay_signature: '0'.repeat(64) })).status, 400);
  const stored = c.payments.payments.get(payment.razorpay_payment_id);
  for (const change of [{ amount: stored.amount - 1 }, { status: 'authorized', captured: false }, { order_id: 'order_other' }]) {
    const original = { ...stored }; Object.assign(stored, change);
    assert.equal((await c.guest.request('/api/payments/verify', 'POST', { ref, ...payment })).status, 409);
    Object.assign(stored, original);
  }
  assert.equal((await c.repo.getReservation(ref)).paymentStatus, 'Unpaid');
});
test('provider outage leaves checkout unpaid and does not open a simulated success path', async t => {
  const c = await setup(t, { mode: 'razorpay' }); await c.register(); const r = await c.reserve(); c.payments.flags.failOrders = true;
  assert.equal((await c.guest.request('/api/payments/create-order', 'POST', { ref: r.body.reservation.ref })).status, 502);
  assert.equal((await c.repo.getReservation(r.body.reservation.ref)).paymentStatus, 'Unpaid');
});
test('payment reconciliation recovers a captured payment after a lost browser callback', async t => {
  const c = await setup(t, { mode: 'razorpay' }); await c.register(); const { ref } = await c.online();
  const r = await c.guest.request(`/api/reservations/${ref}/reconcile`, 'POST'); assert.equal(r.status, 200); assert.equal(r.body.reservation.paymentStatus, 'Paid');
});
test('online refund remains pending until the provider confirms processing', async t => {
  const c = await setup(t, { mode: 'razorpay' }); await c.register(); await c.loginAdmin(); const { ref, payment } = await c.online();
  await c.guest.request('/api/payments/verify', 'POST', { ref, ...payment }); c.payments.flags.failRefunds = true;
  let r = await c.guest.request(`/api/reservations/${ref}/cancel`, 'POST'); assert.equal(r.body.reservation.refundStatus, 'Pending'); assert.equal(r.body.reservation.paymentStatus, 'Paid');
  c.payments.flags.failRefunds = false;
  r = await c.admin.request(`/api/reservations/${ref}/refund`, 'POST'); assert.equal(r.body.reservation.refundStatus, 'Pending');
  c.payments.refunds.get(r.body.reservation.refundId).status = 'processed';
  r = await c.guest.request(`/api/reservations/${ref}/reconcile`, 'POST'); assert.equal(r.body.reservation.refundStatus, 'Refunded'); assert.equal(r.body.reservation.paymentStatus, 'Refunded');
  assert.equal(c.payments.refunds.size, 1);
});
test('a payment captured after inventory is taken is cancelled and queued for refund', async t => {
  const c = await setup(t, { mode: 'razorpay', units: 1 }); await c.register(); const { ref, payment } = await c.online();
  c.clock.value = new Date(c.clock.value.getTime() + 16 * 60000);
  await c.loginAdmin();
  const occupied = await c.admin.request('/api/reservations', 'POST', { ...c.payload, guest: QA_GUEST }, { 'Idempotency-Key': crypto.randomUUID() }); assert.equal(occupied.status, 201, occupied.body.error);
  const result = await c.guest.request('/api/payments/verify', 'POST', { ref, ...payment });
  assert.equal(result.status, 200); assert.equal(result.body.verified, false); assert.equal(result.body.reservation.status, 'Cancelled'); assert.equal(result.body.reservation.refundStatus, 'Pending');
});
test('verified webhook processing is idempotent and rejects untrusted events', async t => {
  const c = await setup(t, { mode: 'razorpay' }); await c.register(); const { ref, payment, order } = await c.online();
  const event = { event: 'payment.captured', payload: { payment: { entity: { id: payment.razorpay_payment_id, order_id: order.orderId } } } };
  const signature = crypto.createHmac('sha256', c.config.webhookSecret).update(JSON.stringify(event)).digest('hex');
  assert.equal((await c.anonymous.request('/api/payments/webhook', 'POST', event, { 'X-Razorpay-Signature': 'invalid' })).status, 400);
  for (let i = 0; i < 2; i++) assert.equal((await c.anonymous.request('/api/payments/webhook', 'POST', event, { 'X-Razorpay-Signature': signature })).status, 200);
  assert.equal((await c.repo.getReservation(ref)).paymentStatus, 'Paid'); assert.equal(c.mailer.sent.size, 1);
});
test('email outage does not fabricate delivery or undo a confirmed reservation', async t => {
  const c = await setup(t); await c.register(); c.mailer.flags.fail = true;
  const r = await c.reserve(); assert.equal(r.status, 201); assert.equal(r.body.reservation.status, 'Confirmed'); assert.equal(r.body.reservation.emailStatus, 'Failed');
  c.mailer.flags.fail = false;
  const sent = await c.guest.request(`/api/reservations/${r.body.reservation.ref}/email`, 'POST'); assert.equal(sent.body.sent, true); assert.equal(c.mailer.sent.size, 1);
});
test('session expiry, logout and CSRF protections fail closed', async t => {
  const c = await setup(t); await c.register();
  assert.equal((await c.guest.request('/api/reservations', 'POST', c.payload, { Origin: 'https://untrusted.invalid', 'Idempotency-Key': crypto.randomUUID() })).status, 403);
  assert.equal((await c.guest.request('/api/auth/profile', 'PUT', QA_GUEST, { 'X-Requested-With': '' })).status, 403);
  assert.equal((await c.guest.request('/api/auth/logout', 'POST')).status, 200); assert.equal((await c.guest.request('/api/reservations')).status, 401);
  await c.guest.request('/api/auth/login', 'POST', { email: QA_GUEST.email, password: QA_GUEST.password }); c.clock.value = new Date('2030-01-09T00:00:00Z');
  assert.equal((await c.guest.request('/api/reservations')).status, 401);
});
test('legacy admin must upgrade its password and the change invalidates old sessions', async t => {
  const c = await setup(t); await c.loginAdmin(); const savedCookie = new Map(c.admin.cookies);
  await c.repo.updateAdmin(QA_ADMIN.email, { passwordPolicyVersion: 0 });
  assert.equal((await c.admin.request('/api/state', 'PUT', { revision: 0, siteContent: c.state.siteContent })).status, 403);
  assert.equal((await c.admin.request('/api/admin/password', 'POST', { currentPassword: QA_ADMIN.password, newPassword: 'Updated-QA-admin-password-2030' })).status, 200);
  const old = new TestClient(c.base); old.cookies = savedCookie; assert.equal((await old.request('/api/admin/state')).status, 401);
  assert.equal((await c.admin.request('/api/admin/state')).status, 200);
});
test('authentication throttling is enforced', async t => {
  const c = await setup(t);
  let result;
  for (let i = 0; i < 16; i++) result = await c.anonymous.request('/api/auth/login', 'POST', { email: 'missing@example.invalid', password: 'Wrong-password-for-QA' });
  assert.equal(result.status, 429);
});
test('database outage does not report successful writes', async t => {
  const c = await setup(t); c.repo.flags.failConnect = true;
  assert.equal((await c.guest.request('/api/auth/register', 'POST', QA_GUEST)).status, 503);
  assert.equal(c.repo.snapshot().users.size, 0);
});
test('provider adapters use the documented order/refund contracts and escape email content', async () => {
  const config = testConfig('razorpay'), calls = [];
  const transport = async (url, options) => { calls.push({ url, options }); return new Response(JSON.stringify(url.includes('/orders') ? { id: 'order_qa', amount: 11200, currency: 'INR' } : { id: 'rfnd_qa', payment_id: 'pay_qa', amount: 11200, status: 'pending' }), { status: 200, headers: { 'Content-Type': 'application/json' } }); };
  const provider = createPaymentProvider(config, transport);
  await provider.createOrder({ ref: 'NV-QA', amountPaise: 11200, currency: 'INR' });
  await provider.refund({ ref: 'NV-QA', paymentId: 'pay_qa', amountPaise: 11200 });
  assert.equal(JSON.parse(calls[0].options.body).amount, 11200); assert.equal(calls[1].options.headers['X-Refund-Idempotency'], 'refund-NV-QA');
  let html;
  const mailer = createMailer({ ...config, resendKey: 'QA-ONLY-KEY', emailFrom: 'QA <sender@example.invalid>' }, async (_url, options) => { html = JSON.parse(options.body).html; return new Response('{"id":"qa-mail"}', { status: 200 }); });
  await mailer.send({ ref: 'NV-QA', guest: { name: '<img src=x onerror=alert(1)>' }, userEmail: 'guest@example.invalid', hotelName: '<script>bad</script>', room: 'QA Suite', roomsCount: 1, checkIn: '2030-01-10', checkOut: '2030-01-12', total: 112, paymentStatus: 'Unpaid', cancellationPolicy: 'QA policy' });
  assert.ok(!html.includes('<script>')); assert.ok(!html.includes('<img ')); assert.ok(html.includes('&lt;img'));
});
