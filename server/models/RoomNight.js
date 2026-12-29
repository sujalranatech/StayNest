import mongoose from 'mongoose';
const schema = new mongoose.Schema({ _id: String, unit: String, night: String, ref: { type: String, index: true }, expiresAt: Date });
schema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
schema.index({ unit: 1, night: 1, expiresAt: 1 });
export const RoomNightModel = mongoose.models.RoomNight || mongoose.model('RoomNight', schema);
