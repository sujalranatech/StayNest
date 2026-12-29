// Read-only checks. No real bookings, payments, emails, or credential changes.
import fs from 'node:fs';
import dotenv from 'dotenv';
import assert from 'node:assert/strict';
import { TestClient } from './support/test-services.mjs';
const config = { ...process.env };
for (const file of ['.env.local', '.env', 'atlas-credentials (1).env']) {
  if (!fs.existsSync(file)) continue;
  for (const [key, value] of Object.entries(dotenv.parse(fs.readFileSync(file)))) if (config[key] === undefined) config[key] = value;
}
const base = process.env.QA_API_URL || 'http://127.0.0.1:5000';
const anonymous = new TestClient(base), admin = new TestClient(base), results = [];
async function check(name, fn) {
  try { await fn(); results.push({ name, result: 'PASS' }); }
  catch (error) { results.push({ name, result: 'FAIL', detail: error.message }); }
}
await check('API/database health', async () => {
  const r = await anonymous.request('/api/health'); assert.equal(r.status, 200); assert.equal(r.body.db, 'connected');
});
await check('Deployment readiness including admin password policy and inventory', async () => {
  const r = await anonymous.request('/api/ready');
  assert.equal(r.status, 200, (r.body.blockers || ['Readiness unavailable']).join(' ')); assert.equal(r.body.ready, true);
});
await check('Configured admin signs in with protected cookie and no JSON token', async () => {
  assert.ok(config.ADMIN_EMAIL && config.ADMIN_PASSWORD, 'Configure the admin credentials in the server environment');
  const r = await admin.request('/api/admin/login', 'POST', { email: config.ADMIN_EMAIL, password: config.ADMIN_PASSWORD });
  assert.equal(r.status, 200); assert.ok(!('token' in r.body));
  assert.match(r.headers.getSetCookie().join(';'), /HttpOnly/);
  assert.equal((await admin.request('/api/admin/state')).status, 200);
});
await check('Anonymous CMS writes and reservation updates are rejected', async () => {
  assert.equal((await anonymous.request('/api/state', 'PUT', {})).status, 401);
  assert.equal((await anonymous.request('/api/reservations/QA-NONEXISTENT', 'PATCH', {})).status, 401);
});
await check('Public catalog is initialized and excludes private collections and secrets', async () => {
  const r = await anonymous.request('/api/bootstrap'); assert.equal(r.status, 200); assert.equal(r.body.initialized, true);
  for (const key of ['reservations', 'users', 'guests', 'activity', 'notifications']) assert.ok(!(key in r.body.state), `Private field exposed: ${key}`);
  for (const key of ['razorpayKeySecret', 'razorpayKeyId', 'authSecret']) assert.ok(!(key in (r.body.state.settings || {})), `Secret setting exposed: ${key}`);
});
await check('Approved payment mode is explicit and cannot fake online success', async () => {
  const r = await anonymous.request('/api/bootstrap');
  assert.ok(['pay_at_property', 'razorpay'].includes(r.body.checkout?.mode));
  if (r.body.checkout.mode === 'pay_at_property') assert.equal(r.body.checkout.onlineAvailable, false);
  assert.equal((await anonymous.request('/api/payments/verify', 'POST', {})).status, 401);
});
await check('Invalid availability dates are rejected', async () => {
  assert.equal((await anonymous.request('/api/availability?checkIn=2030-02-10&checkOut=2030-02-01')).status, 400);
});
await check('Cross-origin writes are rejected', async () => {
  const r = await anonymous.request('/api/auth/login', 'POST', {}, { Origin: 'https://untrusted.example.invalid' }); assert.equal(r.status, 403);
});
await check('Logout clears the admin session', async () => {
  const r = await admin.request('/api/admin/logout', 'POST', {}); assert.equal(r.status, 200);
  assert.equal((await admin.request('/api/admin/state')).status, 401);
});
const report = { base, results, passed: results.filter(r => r.result === 'PASS').length, failed: results.filter(r => r.result === 'FAIL').length };
fs.mkdirSync('qa/results', { recursive: true });
fs.writeFileSync('qa/results/live-readiness.json', JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report, null, 2)); process.exitCode = report.failed ? 1 : 0;
