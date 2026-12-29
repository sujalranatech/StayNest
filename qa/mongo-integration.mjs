// Uses a new, isolated database on the configured cluster. No production collections are touched.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import { loadCatalog } from './support/catalog.mjs';
import { QA_ADMIN, QA_GUEST, TestClient, fakeMailer, fakePayments, testConfig } from './support/test-services.mjs';

const database = `staynest_qa_${Date.now().toString(36)}_${crypto.randomBytes(3).toString('hex')}`;
assert.match(database, /^staynest_qa_[a-z0-9]+_[a-f0-9]{6}$/);
process.env.MONGODB_DB = database;
const { createApp } = await import('../server/app.js');
const { createMongoRepository } = await import('../server/repository.js');
const { default: mongoose } = await import('mongoose');
const repo = createMongoRepository(), config = testConfig(), payments = fakePayments(config), mailer = fakeMailer();
const now = () => new Date('2030-01-01T00:00:00Z');
const server = createApp({ repo, config, payments, mailer, now }).listen(0, '127.0.0.1');
await new Promise(resolve => server.once('listening', resolve));
const base = `http://127.0.0.1:${server.address().port}`, admin = new TestClient(base), guest = new TestClient(base), other = new TestClient(base);
const results = [];
async function check(name, action) {
  await action(); results.push({ name, result: 'PASS' }); console.log(`PASS ${name}`);
}
try {
  const catalog = await loadCatalog();
  catalog.roomUnits = catalog.roomUnits.filter(unit => unit.slug === catalog.rooms[0].slug).slice(0, 1);
  await check('isolated MongoDB connection, indexes, admin login and catalog initialization', async () => {
    assert.equal((await admin.request('/api/admin/login', 'POST', QA_ADMIN)).status, 200);
    const seed = await admin.request('/api/bootstrap/seed', 'POST', catalog); assert.equal(seed.status, 201, seed.body.error);
    assert.equal((await guest.request('/api/auth/register', 'POST', QA_GUEST)).status, 201);
    assert.equal((await other.request('/api/auth/register', 'POST', { ...QA_GUEST, email: 'qa-other@example.invalid' })).status, 201);
    assert.equal(mongoose.connection.name, database);
  });
  const payload = { hotelName: catalog.hotels[0].name, roomName: catalog.rooms[0].name, checkIn: '2030-01-10', checkOut: '2030-01-12', roomsCount: 1 };
  let ref;
  await check('real database transactions prevent concurrent overselling', async () => {
    const requests = await Promise.all(Array.from({ length: 6 }, () => guest.request('/api/reservations', 'POST', payload, { 'Idempotency-Key': crypto.randomUUID() })));
    assert.equal(requests.filter(r => r.status === 201).length, 1, JSON.stringify(requests.map(r => ({ status: r.status, error: r.body.error }))));
    assert.equal(requests.filter(r => r.status === 409).length, 5);
    ref = requests.find(r => r.status === 201).body.reservation.ref;
    assert.equal((await repo.listReservations()).length, 1);
  });
  await check('different accounts cannot access or cancel each other’s reservations', async () => {
    assert.equal((await other.request(`/api/reservations/${ref}`)).status, 404);
    assert.equal((await other.request(`/api/reservations/${ref}/cancel`, 'POST')).status, 404);
  });
  await check('staff collection and cash refund persist correctly', async () => {
    assert.equal((await admin.request(`/api/admin/reservations/${ref}/collect`, 'POST')).body.reservation.paymentStatus, 'Paid');
    assert.equal((await guest.request(`/api/reservations/${ref}/cancel`, 'POST')).body.reservation.refundStatus, 'Pending');
    assert.equal((await admin.request(`/api/admin/reservations/${ref}/cash-refund`, 'POST', { note: 'QA cash refund confirmation' })).body.reservation.paymentStatus, 'Refunded');
  });
  await check('real MongoDB idempotency returns one booking for repeated requests', async () => {
    const key = crypto.randomUUID();
    const results = await Promise.all(Array.from({ length: 3 }, () => guest.request('/api/reservations', 'POST', payload, { 'Idempotency-Key': key })));
    assert.ok(results.every(r => r.status === 201), JSON.stringify(results.map(r => ({ status: r.status, error: r.body.error }))));
    assert.equal(new Set(results.map(r => r.body.reservation.ref)).size, 1);
    ref = results[0].body.reservation.ref;
    assert.equal((await guest.request(`/api/reservations/${ref}/cancel`, 'POST')).status, 200);
  });
  await check('online order, captured-payment verification and refund use persisted records', async () => {
    config.paymentMode = 'razorpay';
    const booking = await guest.request('/api/reservations', 'POST', payload, { 'Idempotency-Key': crypto.randomUUID() }); assert.equal(booking.status, 201, booking.body.error);
    ref = booking.body.reservation.ref;
    const order = await guest.request('/api/payments/create-order', 'POST', { ref }); assert.equal(order.status, 200, order.body.error);
    const payment = payments.complete(order.body.orderId);
    const verified = await guest.request('/api/payments/verify', 'POST', { ref, ...payment }); assert.equal(verified.status, 200, verified.body.error); assert.equal(verified.body.verified, true);
    assert.equal((await repo.getReservation(ref)).paymentStatus, 'Paid');
    const cancellation = await guest.request(`/api/reservations/${ref}/cancel`, 'POST'); assert.equal(cancellation.body.reservation.refundStatus, 'Pending');
    payments.refunds.get(cancellation.body.reservation.refundId).status = 'processed';
    assert.equal((await guest.request(`/api/reservations/${ref}/reconcile`, 'POST')).body.reservation.paymentStatus, 'Refunded');
  });
  await check('checkout persists housekeeping changes and releases the stay locks in one transaction', async () => {
    config.paymentMode = 'pay_at_property';
    const booking = await guest.request('/api/reservations', 'POST', payload, { 'Idempotency-Key': crypto.randomUUID() });
    assert.equal(booking.status, 201, booking.body.error); const stay = booking.body.reservation;
    assert.equal((await admin.request(`/api/reservations/${stay.ref}`, 'PATCH', { status: 'Checked in' })).status, 200);
    const result = await admin.request(`/api/reservations/${stay.ref}`, 'PATCH', { status: 'Checked out' });
    assert.equal(result.status, 200, result.body.error);
    const state = await repo.getState();
    assert.ok(state.roomUnits.filter(u => stay.roomUnits.includes(u.number)).every(u => u.status === 'dirty'));
    const remaining = await repo.findLocks(stay.roomUnits, [payload.checkIn], new Date());
    assert.equal(remaining.length, 0);
  });
  await check('concurrent CMS edits are revision-checked and publicly persisted', async () => {
    const current = (await admin.request('/api/admin/state')).body.state;
    const edits = await Promise.all(['QA edit one', 'QA edit two'].map(aboutTitle => admin.request('/api/state', 'PUT', { revision: current.revision, siteContent: { ...current.siteContent, aboutTitle } })));
    assert.equal(edits.filter(r => r.status === 200).length, 1); assert.equal(edits.filter(r => r.status === 409).length, 1);
    const published = (await other.request('/api/bootstrap')).body.state;
    assert.ok(['QA edit one', 'QA edit two'].includes(published.siteContent.aboutTitle));
    assert.ok(!('users' in published)); assert.ok(!('reservations' in published));
  });
} catch (error) {
  results.push({ name: 'MongoDB integration', result: 'FAIL', detail: error.message }); console.error(error.message); process.exitCode = 1;
} finally {
  server.closeAllConnections(); await new Promise(resolve => server.close(resolve));
  if (mongoose.connection.readyState === 1) {
    assert.equal(mongoose.connection.name, database); assert.match(database, /^staynest_qa_[a-z0-9]+_[a-f0-9]{6}$/);
    await mongoose.connection.dropDatabase(); await mongoose.disconnect();
  }
  fs.mkdirSync('qa/results', { recursive: true });
  fs.writeFileSync('qa/results/mongo-integration.json', JSON.stringify({ databaseWasIsolated: true, provider: 'Injected QA provider; no real money or email', results }, null, 2) + '\n');
}
