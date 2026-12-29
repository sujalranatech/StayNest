import crypto from 'node:crypto';
import { promisify } from 'node:util';
import express from 'express';
import cors from 'cors';
import { readConfig, readiness } from './config.js';
import { createMongoRepository } from './repository.js';
import { createPaymentProvider, createMailer } from './providers.js';
import { createBookingService } from './booking-service.js';
import { AppError, allocatedUnits, email, profile, publicReservation, publicUser, requireValue, safeSettings, safeState, text, validateStatePatch } from './domain.js';

const scrypt = promisify(crypto.scrypt);
async function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  return `${salt}:${(await scrypt(password, salt, 64)).toString('hex')}`;
}
async function verifyPassword(password, stored) {
  const [salt, hex] = String(stored || '').split(':');
  if (!salt || !hex) return false;
  const derived = await scrypt(password, salt, 64);
  const expected = Buffer.from(hex, 'hex');
  return derived.length === expected.length && crypto.timingSafeEqual(derived, expected);
}
function equalSignature(value, expected) {
  return typeof value === 'string' && value.length === expected.length && crypto.timingSafeEqual(Buffer.from(value), Buffer.from(expected));
}

export function createApp(dependencies = {}) {
  const config = dependencies.config || readConfig();
  const repo = dependencies.repo || createMongoRepository();
  const payments = dependencies.payments || createPaymentProvider(config);
  const mailer = dependencies.mailer || createMailer(config);
  const now = dependencies.now || (() => new Date());
  const bookings = createBookingService({ repo, payments, mailer, config, now });
  const app = express();
  app.disable('x-powered-by');
  if (config.production) app.set('trust proxy', 1);
  const originAllowed = origin => origin === config.origin || (!config.production && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin));
  app.use((_req, res, next) => { res.set({ 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'Cache-Control': 'no-store' }); next(); });
  app.use(cors({ origin: (origin, done) => done(null, !origin || originAllowed(origin)), credentials: true, allowedHeaders: ['Content-Type', 'Idempotency-Key', 'X-Requested-With'] }));
  let adminSetup;
  async function connect() {
    await repo.connect();
    if (!adminSetup && config.adminEmail && config.adminPassword) {
      adminSetup = (async () => {
        if (await repo.getAdmin(email(config.adminEmail))) return;
        requireValue(config.adminPassword.length >= 12, 'Configured admin password must contain at least 12 characters.', 503);
        await repo.ensureAdmin({ email: email(config.adminEmail), name: config.adminName, role: 'Owner', passwordHash: await hashPassword(config.adminPassword), passwordPolicyVersion: 1, passwordVersion: 0 });
      })().catch(error => { adminSetup = undefined; throw error; });
    }
    if (adminSetup) await adminSetup;
  }
  app.use('/api', async (_req, _res, next) => { try { await connect(); next(); } catch (error) { if (error instanceof AppError) throw error; throw new AppError(503, 'Database connection unavailable. Please retry.'); } });
  function signSession(type, account) {
    requireValue(config.authSecret.length >= 32, 'Authentication is not configured.', 503);
    const payload = Buffer.from(JSON.stringify({ type, email: account.email, version: account.passwordVersion || 0, exp: Math.floor(now().getTime() / 1000) + (type === 'admin' ? 28800 : 604800) })).toString('base64url');
    return `${payload}.${crypto.createHmac('sha256', config.authSecret).update(payload).digest('base64url')}`;
  }
  function claims(req, type) {
    if (config.authSecret.length < 32) return null;
    const cookie = String(req.headers.cookie || '').split(';').map(v => v.trim()).find(v => v.startsWith(`nivasa_${type}=`));
    if (!cookie) return null;
    const parts = cookie.slice(cookie.indexOf('=') + 1).split('.');
    if (parts.length !== 2) return null;
    const expected = crypto.createHmac('sha256', config.authSecret).update(parts[0]).digest('base64url');
    if (!equalSignature(parts[1], expected)) return null;
    try { const body = JSON.parse(Buffer.from(parts[0], 'base64url').toString()); return body.type === type && typeof body.email === 'string' && body.exp > Math.floor(now().getTime() / 1000) ? body : null; } catch { return null; }
  }
  const cookieOptions = { httpOnly: true, secure: config.production, sameSite: 'lax', path: '/' };
  async function identity(req, type) {
    const value = claims(req, type);
    const account = value ? await (type === 'admin' ? repo.getAdmin(value.email) : repo.getUser(value.email)) : null;
    if (account && (value.version || 0) !== (account.passwordVersion || 0)) return null;
    return type === 'admin' && account && !['Owner', 'Admin', 'Manager'].includes(account.role) ? null : account;
  }
  async function requireAdmin(req, _res, next) {
    req.admin = await identity(req, 'admin');
    requireValue(req.admin && ['Owner', 'Admin', 'Manager'].includes(req.admin.role), 'Admin authentication required.', 401);
    if (req.method !== 'GET' && req.path !== '/api/admin/password') requireValue(req.admin.passwordPolicyVersion === 1, 'Update the admin password in Settings before making changes.', 403);
    next();
  }
  async function requireGuest(req, _res, next) {
    req.user = await identity(req, 'guest'); requireValue(req.user, 'Please sign in to your guest account.', 401); next();
  }
  async function requireAccount(req, _res, next) {
    req.admin = await identity(req, 'admin'); req.user = await identity(req, 'guest');
    requireValue(req.admin || req.user, 'Authentication required.', 401);
    if (req.admin && req.method !== 'GET') requireValue(req.admin.passwordPolicyVersion === 1, 'Update the admin password in Settings before making changes.', 403);
    next();
  }
  async function ownReservation(req) {
    const booking = await repo.getReservation(text(req.params.ref || req.body?.ref || '', 80));
    requireValue(booking && (req.admin || booking.userEmail === req.user?.email), 'Reservation not found.', 404); return booking;
  }
  function limit(scope, count = 30, minutes = 15) {
    return async (req, _res, next) => { await repo.rateLimit(`${scope}:${req.ip}`, count, minutes * 60000, now()); next(); };
  }
  // Preserve webhook bytes before the JSON parser. Replayed events are handled idempotently by booking state.
  app.post('/api/payments/webhook', express.raw({ type: 'application/json', limit: '1mb' }), async (req, res) => {
    requireValue(config.webhookSecret, 'Webhook is not configured.', 503);
    requireValue(Buffer.isBuffer(req.body), 'A JSON webhook body is required.');
    const expected = crypto.createHmac('sha256', config.webhookSecret).update(req.body).digest('hex');
    requireValue(equalSignature(req.headers['x-razorpay-signature'], expected), 'Invalid webhook signature.', 400);
    let event;
    try { event = JSON.parse(req.body.toString()); } catch { throw new AppError(400, 'Invalid webhook JSON.'); }
    const payment = event.payload?.payment?.entity, refund = event.payload?.refund?.entity;
    if (['payment.captured', 'order.paid'].includes(event.event) && payment?.order_id && payment.id) {
      const booking = await repo.getReservationByOrder(payment.order_id);
      if (booking) await bookings.finalize(booking.ref, payment.id);
    } else if (['refund.processed', 'refund.failed', 'refund.created'].includes(event.event) && refund?.payment_id) {
      const matches = await repo.listReservations({ paymentId: refund.payment_id, status: 'Cancelled' });
      for (const booking of matches) {
        if (booking.refundId && booking.refundId !== refund.id) continue;
        const verified = await payments.getRefund(booking.paymentId, refund.id);
        requireValue(verified.payment_id === booking.paymentId && verified.amount === booking.amountPaise, 'Refund does not match this reservation.', 409);
        await repo.updateReservation(booking.ref, { refundId: verified.id, refundStatus: verified.status === 'processed' ? 'Refunded' : verified.status === 'failed' ? 'Failed' : 'Pending', paymentStatus: verified.status === 'processed' ? 'Refunded' : 'Paid' });
      }
    }
    res.json({ ok: true });
  });
  app.use(express.json({ limit: '5mb' }));
  app.use('/api', (req, _res, next) => {
    if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
      requireValue(!req.headers.origin || originAllowed(req.headers.origin), 'Request origin is not allowed.', 403);
      requireValue(req.is('application/json'), 'JSON requests are required.', 415);
      requireValue(req.body && typeof req.body === 'object' && !Array.isArray(req.body), 'A JSON object is required.');
      requireValue(req.headers['x-requested-with'] === 'Nivasa', 'Use the website to submit this request.', 403);
    } next();
  });
  app.get('/api/health', (_req, res) => res.json({ ok: true, db: 'connected' }));
  app.get('/api/ready', async (_req, res) => {
    const report = readiness(config);
    const admin = config.adminEmail ? await repo.getAdmin(config.adminEmail.toLowerCase()) : null;
    if (!admin || admin.passwordPolicyVersion !== 1) report.blockers.push('Complete the administrator password setup in Settings.');
    const state = await repo.getState();
    if (!state?.hotels?.length || !state?.rooms?.length || !state?.roomUnits?.length) report.blockers.push('Initialize the property catalog and bookable room inventory.');
    report.ready = report.blockers.length === 0;
    res.status(report.ready ? 200 : 503).json({ ok: report.ready, ...report });
  });
  app.get('/api/bootstrap', async (_req, res) => {
    const state = await repo.getState();
    res.json({ ok: true, initialized: Boolean(state), state: state ? safeState(state) : undefined, checkout: { mode: config.paymentMode, onlineAvailable: config.paymentMode === 'razorpay' && Boolean(config.razorpayKeyId && config.razorpayKeySecret) } });
  });
  app.get('/api/session', async (req, res) => {
    const [user, admin] = await Promise.all([identity(req, 'guest'), identity(req, 'admin')]);
    res.json({ ok: true, user: publicUser(user), admin: admin ? { email: admin.email, name: admin.name, role: admin.role, requiresPasswordChange: admin.passwordPolicyVersion !== 1 } : null });
  });
  app.post('/api/auth/register', limit('register', 10), async (req, res) => {
    requireValue(config.authSecret.length >= 32, 'Authentication is not configured.', 503);
    const mail = email(req.body.email), password = req.body.password;
    requireValue(typeof password === 'string' && password.length >= 12 && password.length <= 128, 'Use a password between 12 and 128 characters.');
    const user = await repo.createUser({ ...profile(req.body), email: mail, passwordHash: await hashPassword(password) });
    res.cookie('nivasa_guest', signSession('guest', user), { ...cookieOptions, maxAge: 604800000 });
    res.status(201).json({ ok: true, user: publicUser(user) });
  });
  for (const type of ['guest', 'admin']) {
    app.post(type === 'admin' ? '/api/admin/login' : '/api/auth/login', limit(`login-${type}`, 15), async (req, res) => {
      requireValue(config.authSecret.length >= 32, 'Authentication is not configured.', 503);
      const mail = email(req.body.email);
      requireValue(typeof req.body.password === 'string' && req.body.password.length <= 128, 'Invalid email or password.', 401);
      const account = await (type === 'admin' ? repo.getAdmin(mail) : repo.getUser(mail));
      const valid = await verifyPassword(req.body.password, account?.passwordHash || `${'0'.repeat(32)}:${'0'.repeat(128)}`);
      requireValue(account && valid, 'Invalid email or password.', 401);
      res.cookie(`nivasa_${type}`, signSession(type, account), { ...cookieOptions, maxAge: type === 'admin' ? 28800000 : 604800000 });
      res.json({ ok: true, ...(type === 'admin' ? { admin: { email: account.email, name: account.name, role: account.role, requiresPasswordChange: account.passwordPolicyVersion !== 1 } } : { user: publicUser(account) }) });
    });
    app.post(type === 'admin' ? '/api/admin/logout' : '/api/auth/logout', (_req, res) => res.clearCookie(`nivasa_${type}`, cookieOptions).json({ ok: true }));
  }
  app.put('/api/auth/profile', requireGuest, async (req, res) => {
    requireValue(req.body.email === undefined || (typeof req.body.email === 'string' && req.body.email.toLowerCase() === req.user.email), 'Email changes require a separate verified process.');
    res.json({ ok: true, user: publicUser(await repo.updateUser(req.user.email, profile(req.body))) });
  });
  app.post('/api/admin/password', requireAdmin, limit('admin-password', 10), async (req, res) => {
    requireValue(typeof req.body.currentPassword === 'string' && req.body.currentPassword.length <= 128 && await verifyPassword(req.body.currentPassword, req.admin.passwordHash), 'Current password is incorrect.', 401);
    const password = req.body.newPassword;
    requireValue(typeof password === 'string' && password.length >= 12 && password.length <= 128 && password !== req.body.currentPassword, 'Choose a different password between 12 and 128 characters.');
    const version = req.admin.passwordVersion || 0;
    const updated = await repo.updateAdmin(req.admin.email, { passwordHash: await hashPassword(password), passwordPolicyVersion: 1, passwordVersion: version + 1 }, version ? { passwordVersion: version } : { $or: [{ passwordVersion: 0 }, { passwordVersion: { $exists: false } }] });
    requireValue(updated, 'The password changed in another session. Sign in again.', 409);
    res.cookie('nivasa_admin', signSession('admin', updated), { ...cookieOptions, maxAge: 28800000 });
    res.json({ ok: true });
  });
  app.get('/api/reservations', requireGuest, async (req, res) => res.json({ ok: true, reservations: (await repo.listReservations({ userEmail: req.user.email })).map(publicReservation) }));
  app.get('/api/reservations/:ref', requireAccount, async (req, res) => res.json({ ok: true, reservation: publicReservation(await ownReservation(req)) }));
  app.post('/api/inquiries', limit('reserve', 30), async (req, res) => {
    const key = req.headers['idempotency-key'];
    requireValue(typeof key === 'string' && /^[a-zA-Z0-9_-]{10,100}$/.test(key), 'A valid inquiry request key is required.');
    const inquiryUser = { ...profile(req.body), email: email(req.body.email) };
    const reservation = await bookings.reserve(req.body, inquiryUser, key, true);
    res.status(201).json({ ok: true, reservation: publicReservation(reservation) });
  });
  app.post('/api/reservations', requireAccount, limit('reserve', 30), async (req, res) => {
    const key = req.headers['idempotency-key'];
    requireValue(typeof key === 'string' && /^[a-zA-Z0-9_-]{10,100}$/.test(key), 'A valid booking request key is required.');
    const user = req.admin && req.body.guest ? { ...profile(req.body.guest), email: email(req.body.guest.email) } : req.user;
    requireValue(user, 'Guest details are required.');
    const reservation = await bookings.reserve(req.body, user, key, Boolean(req.admin && req.body.guest));
    res.status(201).json({ ok: true, reservation: publicReservation(reservation) });
  });
  app.post('/api/reservations/:ref/pay', requireAccount, async (req, _res) => { await ownReservation(req); throw new AppError(410, 'Direct payment updates are disabled. Complete verified checkout instead.'); });
  app.post('/api/reservations/:ref/cancel', requireAccount, limit('cancel', 30), async (req, res) => {
    const booking = await ownReservation(req);
    res.json({ ok: true, reservation: publicReservation(await bookings.cancel(booking.ref, Boolean(req.admin))) });
  });
  app.post('/api/reservations/:ref/refund', requireAdmin, limit('refund', 30), async (req, res) => {
    const booking = await ownReservation(req); res.json({ ok: true, reservation: publicReservation(await bookings.refund(booking.ref)) });
  });
  app.patch('/api/reservations/:ref', requireAdmin, async (req, res) => {
    const booking = await ownReservation(req);
    requireValue(Object.keys(req.body).every(k => ['status', 'remark'].includes(k)), 'Only status and remarks can be edited here.');
    if (req.body.status === 'Cancelled') return res.json({ ok: true, reservation: publicReservation(await bookings.cancel(booking.ref, true)) });
    const transitions = { Pending: ['Confirmed'], Confirmed: ['Checked in'], 'Checked in': ['Checked out'] };
    if (req.body.status) requireValue((transitions[booking.status] || []).includes(req.body.status), 'This status change is not allowed.', 409);
    requireValue(!(booking.status === 'Pending' && req.body.status === 'Confirmed' && booking.paymentMethod === 'Razorpay'), 'Online bookings require verified payment.', 409);
    const patch = { ...(req.body.status ? { status: req.body.status } : {}), ...(req.body.remark !== undefined ? { remark: text(req.body.remark, 1000) } : {}) };
    const updated = await repo.transaction(async tx => {
      const result = await tx.updateReservation(booking.ref, patch, { status: booking.status });
      requireValue(result, 'This reservation changed in another session. Refresh and try again.', 409);
      if (patch.status === 'Checked out') {
        const state = await tx.getState(), units = new Set(allocatedUnits(booking));
        const saved = await tx.saveState({ roomUnits: state.roomUnits.map(unit => units.has(unit.number) ? { ...unit, status: 'dirty' } : unit) }, state.revision || 0);
        requireValue(saved, 'Room inventory changed. Refresh and try again.', 409);
        await tx.releaseLocks(booking.ref);
      }
      await tx.addActivity(`${booking.ref}: ${result.status}`);
      return result;
    });
    res.json({ ok: true, reservation: publicReservation(updated) });
  });
  app.delete('/api/reservations/:ref', requireAdmin, async (_req, _res) => { throw new AppError(405, 'Reservations are retained for audit. Cancel instead.'); });
  app.post('/api/admin/reservations/:ref/collect', requireAdmin, async (req, res) => {
    const booking = await ownReservation(req);
    requireValue(booking.status !== 'Cancelled' && booking.paymentMethod === 'Pay at property' && booking.paymentStatus === 'Unpaid', 'This booking cannot be collected at the property.', 409);
    const updated = await repo.updateReservation(booking.ref, { paymentStatus: 'Paid', paymentMethod: 'Cash at property', paymentId: `cash-${crypto.randomUUID()}` }, { paymentStatus: 'Unpaid' });
    requireValue(updated, 'Payment was already recorded. Refresh this booking.', 409);
    await repo.addActivity(`Property payment recorded for ${booking.ref}`, req.admin.email);
    res.json({ ok: true, reservation: publicReservation(updated) });
  });
  app.post('/api/admin/reservations/:ref/cash-refund', requireAdmin, async (req, res) => {
    const booking = await ownReservation(req);
    requireValue(booking.status === 'Cancelled' && booking.paymentMethod === 'Cash at property' && booking.paymentStatus === 'Paid' && booking.refundStatus === 'Pending', 'No cash refund is pending.', 409);
    const note = text(req.body.note || '', 500); requireValue(note.length >= 5, 'Record a refund receipt or reason.');
    const updated = await repo.updateReservation(booking.ref, { paymentStatus: 'Refunded', refundStatus: 'Refunded', remark: `${booking.remark || ''}\nCash refund: ${note}` }, { paymentStatus: 'Paid', refundStatus: 'Pending' });
    requireValue(updated, 'This refund changed in another session.', 409);
    await repo.addActivity(`Cash refund recorded for ${booking.ref}`, req.admin.email);
    res.json({ ok: true, reservation: publicReservation(updated) });
  });
  app.post('/api/payments/create-order', requireAccount, limit('checkout', 30), async (req, res) => {
    const booking = await ownReservation(req), order = await bookings.createOrder(booking.ref);
    res.json({ ok: true, mode: config.razorpayKeyId.startsWith('rzp_live_') ? 'live' : 'test', orderId: order.orderId, amount: order.amountPaise, currency: order.currency, keyId: order.keyId });
  });
  app.post('/api/payments/verify', requireAccount, limit('verify', 60), async (req, res) => {
    const booking = await ownReservation(req);
    const { razorpay_order_id: orderId, razorpay_payment_id: paymentId, razorpay_signature: signature } = req.body;
    requireValue(typeof orderId === 'string' && typeof paymentId === 'string' && typeof signature === 'string' && /^[a-f0-9]{64}$/.test(signature), 'Complete payment verification details are required.');
    requireValue(config.razorpayKeySecret && booking.orderId === orderId, 'Payment order does not match this reservation.');
    const expected = crypto.createHmac('sha256', config.razorpayKeySecret).update(`${booking.orderId}|${paymentId}`).digest('hex');
    requireValue(equalSignature(signature, expected), 'Invalid payment signature.');
    const updated = await bookings.finalize(booking.ref, paymentId);
    res.json({ ok: true, verified: updated.status === 'Confirmed' && updated.paymentStatus === 'Paid', reservation: publicReservation(updated) });
  });
  app.post('/api/reservations/:ref/reconcile', requireAccount, limit('reconcile', 60), async (req, res) => {
    const booking = await ownReservation(req);
    if (booking.orderId && booking.paymentStatus === 'Unpaid') {
      const list = await payments.listPayments(booking.orderId), captured = (list.items || []).find(p => p.status === 'captured');
      if (captured) await bookings.finalize(booking.ref, captured.id);
    } else if (booking.status === 'Cancelled' && booking.refundStatus === 'Pending' && booking.paymentMethod === 'Razorpay') await bookings.refund(booking.ref);
    res.json({ ok: true, reservation: publicReservation(await repo.getReservation(booking.ref)) });
  });
  app.get('/api/availability', async (req, res) => res.json({ ok: true, ...await bookings.availability(req.query.checkIn, req.query.checkOut) }));
  app.post('/api/reviews', requireGuest, limit('review', 10), async (req, res) => {
    const booking = await repo.getReservation(text(req.body.reservationRef || '', 80));
    requireValue(booking?.userEmail === req.user.email && booking.status === 'Checked out', 'Reviews are available after your completed stay.', 403);
    const rating = req.body.rating, comment = text(req.body.comment || '', 2000);
    requireValue(Number.isInteger(rating) && rating >= 1 && rating <= 5 && comment.length >= 5, 'Choose a rating and write at least 5 characters.');
    const review = { id: crypto.randomUUID(), reservationRef: booking.ref, hotelSlug: booking.hotelSlug, guestName: `${req.user.firstName} ${req.user.lastName}`, rating, comment, approved: false, createdAt: now().toISOString().slice(0, 10) };
    await repo.transaction(async tx => {
      const state = await tx.getState(); requireValue(!(state.reviews || []).some(r => r.reservationRef === booking.ref), 'You already submitted a review for this stay.', 409);
      requireValue(await tx.saveState({ reviews: [review, ...(state.reviews || [])] }, state.revision || 0), 'Reviews changed; please retry.', 409);
    });
    res.status(201).json({ ok: true, review });
  });
  app.post('/api/reservations/:ref/email', requireAccount, limit('email', 10), async (req, res) => { const booking = await ownReservation(req); res.json({ ok: true, ...await bookings.sendConfirmation(booking.ref) }); });
  app.get('/api/admin/state', requireAdmin, async (_req, res) => {
    const [state, reservations, users] = await Promise.all([repo.getState(), repo.listReservations(), repo.listUsers()]);
    if (!state) return res.json({ ok: true, initialized: false });
    const guests = users.map(user => {
      const stays = reservations.filter(r => r.userEmail === user.email && r.status !== 'Cancelled');
      return { id: user.email, guest: { name: `${user.firstName} ${user.lastName}`, sub: user.email }, phone: user.phone || '', country: user.city || '', tier: user.tier || 'Member', stays: stays.length, nights: stays.reduce((sum, r) => sum + r.nights, 0), spend: stays.filter(r => r.paymentStatus === 'Paid').reduce((sum, r) => sum + r.total, 0), since: user.since || '', tags: ['Direct'] };
    });
    for (const booking of reservations) if (!guests.some(g => g.id === booking.userEmail)) guests.push({ id: booking.userEmail, guest: { name: booking.guest.name, sub: booking.userEmail }, phone: booking.guest.phone || '', country: '', tier: 'Member', stays: 1, nights: booking.nights, spend: booking.paymentStatus === 'Paid' ? booking.total : 0, since: booking.checkIn.slice(0, 7), tags: ['Front desk'] });
    const result = safeState(state, true);
    const occupied = new Map(reservations.filter(r => r.status === 'Checked in').flatMap(r => allocatedUnits(r).map(number => [number, r.guest.name])));
    result.roomUnits = result.roomUnits.map(unit => occupied.has(unit.number) ? { ...unit, status: 'occupied', guest: occupied.get(unit.number) } : unit);
    res.json({ ok: true, initialized: true, state: { ...result, reservations: reservations.map(publicReservation), guests, activity: state.activity || [] }, integrations: readiness(config) });
  });
  app.post('/api/bootstrap/seed', requireAdmin, async (req, res) => {
    requireValue(!await repo.getState(), 'Catalog already initialized.', 409);
    const state = { ...req.body, activity: [], notifications: [], guests: [], reviews: [], settings: safeSettings(req.body.settings, true), revision: 0 };
    const validated = validateStatePatch(state, state), created = await repo.seedState({ ...validated, activity: [], notifications: [] });
    res.status(201).json({ ok: true, seeded: true, revision: created.revision });
  });
  app.put('/api/state', requireAdmin, async (req, res) => {
    requireValue(Number.isInteger(req.body.revision) && req.body.revision >= 0, 'A catalog revision is required.');
    const updated = await repo.transaction(async tx => {
      const state = await tx.getState(); requireValue(state, 'Initialize the catalog first.', 409);
      const patch = validateStatePatch(req.body, state);
      if (patch.roomUnits) {
        const stays = await tx.listReservations({ status: { $in: ['Pending', 'Confirmed', 'Checked in'] }, checkOut: { $gte: now().toISOString().slice(0, 10) } });
        for (const booking of stays) for (const number of allocatedUnits(booking)) requireValue(patch.roomUnits.some(u => u.number === number && (!booking.roomSlug || u.slug === booking.roomSlug) && u.status !== 'ooo'), 'A reserved unit cannot be removed, reassigned, or marked out of order.', 409);
      }
      const saved = await tx.saveState(patch, req.body.revision);
      requireValue(saved, 'Another administrator saved changes. Reload the latest catalog before retrying.', 409);
      return saved;
    });
    res.json({ ok: true, revision: updated.revision });
  });
  app.post('/api/admin/notifications/read', requireAdmin, async (_req, res) => { await repo.markNotificationsRead(); res.json({ ok: true }); });
  app.get('/api/admin/integrations', requireAdmin, (_req, res) => res.json({ ok: true, ...readiness(config) }));
  app.post('/api/upload', requireAdmin, limit('upload', 30), async (req, res) => {
    const data = req.body.dataUrl;
    requireValue(typeof data === 'string' && data.length <= 3500000 && /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(data), 'Upload a PNG, JPEG, or WebP image smaller than 2.5 MB.');
    res.json({ ok: true, url: data, provider: 'inline' });
  });
  app.use('/api', (_req, _res) => { throw new AppError(404, 'API route not found.'); });
  app.use((error, req, res, _next) => {
    const status = error.code === 11000 ? 409 : error.status || (error.name === 'ValidationError' ? 400 : 500);
    const message = error.code === 11000 ? 'This account or booking request already exists.' : status < 500 || error instanceof AppError ? error.message : 'The service could not complete the request. Please try again.';
    if (status >= 500) console.error(`[api] ${req.method} ${req.path}: ${status}`);
    res.status(status).json({ ok: false, error: message });
  });
  return app;
}
export const app = createApp();
