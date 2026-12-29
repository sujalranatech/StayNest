import mongoose from 'mongoose';
import crypto from 'node:crypto';
import { connectToDatabase } from './db.js';
import { AdminModel } from './models/Admin.js';
import { UserModel } from './models/User.js';
import { AppStateModel } from './models/AppState.js';
import { ReservationModel } from './models/Reservation.js';
import { RoomNightModel } from './models/RoomNight.js';
import { RateLimitModel } from './models/RateLimit.js';
import { AppError } from './domain.js';

export const STATE_ID = 'staynest_main';
export function createMongoRepository() {
  let ready;
  function scoped(session) {
    const options = { ...(session ? { session } : {}), returnDocument: 'after', runValidators: true };
    const read = query => (session ? query.session(session) : query).lean();
    return {
      getState: () => read(AppStateModel.findById(STATE_ID)),
      seedState: async state => { const [doc] = await AppStateModel.create([{ ...state, _id: STATE_ID, revision: 0 }], { session }); return doc.toObject(); },
      saveState: (patch, revision) => read(AppStateModel.findOneAndUpdate({ _id: STATE_ID, ...(revision === 0 ? { $or: [{ revision: 0 }, { revision: { $exists: false } }] } : { revision }) }, { $set: patch, $inc: { revision: 1 } }, options)),
      getUser: mail => read(UserModel.findOne({ email: mail })),
      getAdmin: mail => read(AdminModel.findOne({ email: mail })),
      updateAdmin: (mail, patch, filter = {}) => read(AdminModel.findOneAndUpdate({ email: mail, ...filter }, { $set: patch }, options)),
      createUser: async user => { const [doc] = await UserModel.create([user], { session }); return doc.toObject(); },
      updateUser: (mail, patch) => read(UserModel.findOneAndUpdate({ email: mail }, { $set: patch }, options)),
      listUsers: () => read(UserModel.find({}, { passwordHash: 0 })),
      getReservation: ref => read(ReservationModel.findOne({ ref })),
      getReservationByOrder: orderId => read(ReservationModel.findOne({ orderId })),
      getReservationByRequest: (userEmail, requestKey) => read(ReservationModel.findOne({ userEmail, requestKey })),
      listReservations: (filter = {}) => read(ReservationModel.find(filter).sort({ createdAt: -1 })),
      createReservation: async data => { const [doc] = await ReservationModel.create([data], { session }); return doc.toObject(); },
      updateReservation: (ref, patch, filter = {}) => read(ReservationModel.findOneAndUpdate({ ref, ...filter }, { $set: patch }, options)),
      findLocks: (units, dates, now) => read(RoomNightModel.find({ unit: { $in: units }, night: { $in: dates }, expiresAt: { $gt: now } })),
      removeExpiredLocks: (units, dates, now) => RoomNightModel.deleteMany({ unit: { $in: units }, night: { $in: dates }, expiresAt: { $lte: now } }, { session }),
      insertLocks: records => RoomNightModel.insertMany(records, { session, ordered: true }),
      releaseLocks: ref => RoomNightModel.deleteMany({ ref }, { session }),
      extendLocks: (ref, expiresAt) => RoomNightModel.updateMany({ ref }, { $set: { expiresAt } }, { session }),
      addActivity: (title, detail = '') => AppStateModel.updateOne({ _id: STATE_ID }, { $push: {
        activity: { $each: [{ id: crypto.randomUUID(), title, detail, time: new Date().toISOString(), tone: 'info' }], $position: 0, $slice: 50 },
        notifications: { $each: [{ id: crypto.randomUUID(), title, time: new Date().toISOString(), unread: true }], $position: 0, $slice: 50 },
      } }, { session }),
      markNotificationsRead: () => AppStateModel.updateOne({ _id: STATE_ID }, { $set: { 'notifications.$[].unread': false } }, { session }),
    };
  }
  return {
    ...scoped(),
    async connect() {
      await connectToDatabase();
      if (!ready) ready = Promise.all([ReservationModel.init(), RoomNightModel.init(), RateLimitModel.init(), UserModel.init()]).catch(error => { ready = undefined; throw error; });
      await ready;
    },
    async ensureAdmin(user) {
      await AdminModel.updateOne({ email: user.email }, { $setOnInsert: user }, { upsert: true });
    },
    async transaction(work) { return mongoose.connection.transaction(session => work(scoped(session))); },
    async rateLimit(key, limit, windowMs, now) {
      const bucket = Math.floor(now.getTime() / windowMs);
      const id = crypto.createHash('sha256').update(`${key}:${bucket}`).digest('hex');
      const record = await RateLimitModel.findOneAndUpdate({ _id: id }, { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date((bucket + 2) * windowMs) } }, { upsert: true, returnDocument: 'after' }).lean();
      if (record.count > limit) throw new AppError(429, 'Too many attempts. Please try again later.');
    },
  };
}
