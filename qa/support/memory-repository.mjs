import { AppError } from '../../server/domain.js';
const clone = value => value === undefined ? undefined : structuredClone(value);
function matches(doc, filter = {}) {
  if (!doc) return false;
  return Object.entries(filter).every(([key, value]) => {
    if (key === '$or') return value.some(option => matches(doc, option));
    const field = doc[key];
    if (value && typeof value === 'object' && !(value instanceof Date) && !Array.isArray(value)) {
      return Object.entries(value).every(([op, target]) => {
        if (op === '$exists') return (field !== undefined) === target;
        if (op === '$in') return target.includes(field);
        if (op === '$ne') return field !== target;
        if (op === '$gt') return field > target;
        if (op === '$gte') return field >= target;
        if (op === '$lt') return field < target;
        if (op === '$lte') return field <= target;
        throw Error(`Unsupported fixture operator ${op}`);
      });
    }
    return field === value;
  });
}
function duplicate() { const error = Error('Duplicate test record'); error.code = 11000; return error; }
export function createMemoryRepository(initial) {
  let data = { state: clone(initial), users: new Map(), admins: new Map(), reservations: new Map(), locks: new Map() };
  const flags = { failSave: false, failConnect: false };
  const rates = new Map();
  let queue = Promise.resolve();
  const repo = {
    flags,
    snapshot: () => clone(data),
    async connect() { if (flags.failConnect) throw Error('QA database unavailable'); },
    async ensureAdmin(admin) { if (!data.admins.has(admin.email)) data.admins.set(admin.email, clone(admin)); },
    async getState() { return clone(data.state); },
    async seedState(state) { if (data.state) throw duplicate(); data.state = clone({ ...state, revision: 0 }); return clone(data.state); },
    async saveState(patch, revision) {
      if (flags.failSave) throw new AppError(503, 'QA save service unavailable.');
      if (!data.state || (data.state.revision || 0) !== revision) return null;
      data.state = { ...data.state, ...clone(patch), revision: revision + 1 }; return clone(data.state);
    },
    async getUser(email) { return clone(data.users.get(email) || null); },
    async getAdmin(email) { return clone(data.admins.get(email) || null); },
    async updateAdmin(email, patch, filter = {}) { const admin = data.admins.get(email); if (!matches(admin, filter)) return null; Object.assign(admin, clone(patch)); return clone(admin); },
    async createUser(user) { if (data.users.has(user.email)) throw duplicate(); const created = { ...clone(user), tier: 'Member', since: '2026-12' }; data.users.set(user.email, created); return clone(created); },
    async updateUser(email, patch) { const user = data.users.get(email); if (!user) return null; Object.assign(user, clone(patch)); return clone(user); },
    async listUsers() { return [...data.users.values()].map(user => { const { passwordHash, ...safe } = clone(user); return safe; }); },
    async getReservation(ref) { return clone(data.reservations.get(ref) || null); },
    async getReservationByOrder(orderId) { return clone([...data.reservations.values()].find(b => b.orderId === orderId) || null); },
    async getReservationByRequest(email, key) { return clone([...data.reservations.values()].find(b => b.userEmail === email && b.requestKey === key) || null); },
    async listReservations(filter = {}) { return [...data.reservations.values()].filter(b => matches(b, filter)).map(clone); },
    async createReservation(booking) { if (data.reservations.has(booking.ref) || [...data.reservations.values()].some(b => b.userEmail === booking.userEmail && b.requestKey === booking.requestKey)) throw duplicate(); data.reservations.set(booking.ref, clone(booking)); return clone(booking); },
    async updateReservation(ref, patch, filter = {}) { const booking = data.reservations.get(ref); if (!matches(booking, filter)) return null; Object.assign(booking, clone(patch)); return clone(booking); },
    async findLocks(units, dates, now) { return [...data.locks.values()].filter(l => units.includes(l.unit) && dates.includes(l.night) && l.expiresAt > now).map(clone); },
    async removeExpiredLocks(units, dates, now) { for (const [key, lock] of data.locks) if (units.includes(lock.unit) && dates.includes(lock.night) && lock.expiresAt <= now) data.locks.delete(key); },
    async insertLocks(locks) { for (const lock of locks) { if (data.locks.has(lock._id)) throw duplicate(); data.locks.set(lock._id, clone(lock)); } },
    async releaseLocks(ref) { for (const [key, lock] of data.locks) if (lock.ref === ref) data.locks.delete(key); },
    async extendLocks(ref, expiresAt) { for (const lock of data.locks.values()) if (lock.ref === ref) lock.expiresAt = clone(expiresAt); },
    async addActivity(title, detail) { if (!data.state) return; data.state.activity = [{ id: `qa-${Date.now()}`, title, detail, time: 'Just now', tone: 'info' }, ...(data.state.activity || [])]; data.state.notifications = [{ id: `qa-${Date.now()}`, title, time: 'Just now', unread: true }, ...(data.state.notifications || [])]; },
    async markNotificationsRead() { data.state.notifications = (data.state.notifications || []).map(n => ({ ...n, unread: false })); },
    async rateLimit(key, limit, windowMs, now) { const id = `${key}:${Math.floor(now.getTime() / windowMs)}`; rates.set(id, (rates.get(id) || 0) + 1); if (rates.get(id) > limit) throw new AppError(429, 'Too many attempts. Please try again later.'); },
    async transaction(work) {
      const previous = queue;
      let unlock; queue = new Promise(resolve => { unlock = resolve; });
      await previous;
      const backup = clone(data);
      try { return await work(repo); } catch (error) { data = backup; throw error; } finally { unlock(); }
    },
  };
  return repo;
}
