import crypto from 'node:crypto';

export class AppError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
export function requireValue(condition, message, status = 400) {
  if (!condition) throw new AppError(status, message);
}
export function text(value, max = 200) {
  requireValue(typeof value === 'string' && value.trim().length <= max, 'Invalid text field.');
  return value.trim();
}
export function email(value) {
  const result = text(value || '', 254).toLowerCase();
  requireValue(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(result), 'Enter a valid email address.');
  return result;
}
export function profile(body) {
  const firstName = text(body.firstName || '', 80);
  const lastName = text(body.lastName || '', 80);
  requireValue(firstName && lastName, 'First and last name are required.');
  const phone = text(body.phone || '', 30);
  requireValue(!phone || /^[+\d ()-]{7,30}$/.test(phone), 'Enter a valid phone number.');
  return { firstName, lastName, phone, gender: text(body.gender || '', 30), emergencyContact: text(body.emergencyContact || '', 40), city: text(body.city || '', 120) };
}
export function publicUser(doc) {
  if (!doc) return null;
  return { firstName: doc.firstName, lastName: doc.lastName, email: doc.email, phone: doc.phone || '', gender: doc.gender || '', emergencyContact: doc.emergencyContact || '', city: doc.city || '' };
}
export function dateRange(checkIn, checkOut, now = new Date(), future = true) {
  for (const date of [checkIn, checkOut]) {
    const parsed = new Date(`${date}T00:00:00Z`);
    requireValue(typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date) && Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date, 'Select valid stay dates.');
  }
  const nights = (Date.parse(checkOut) - Date.parse(checkIn)) / 86400000;
  requireValue(Number.isInteger(nights) && nights > 0 && nights <= 90, 'Stay must be between 1 and 90 nights.');
  // Properties currently operate in India. Keep the booking boundary independent of the server timezone.
  const today = new Date(now.getTime() + 330 * 60000).toISOString().slice(0, 10);
  if (future) requireValue(checkIn > today, 'Check-in must be tomorrow or later.');
  return { checkIn, checkOut, nights, dates: Array.from({ length: nights }, (_, i) => new Date(Date.parse(checkIn) + i * 86400000).toISOString().slice(0, 10)) };
}
export function quoteBooking(state, body, user, mode, now) {
  const dates = dateRange(body.checkIn || body.startDate, body.checkOut || body.endDate, now);
  const roomsCount = body.roomsCount ?? 1;
  requireValue(Number.isInteger(roomsCount) && roomsCount >= 1 && roomsCount <= 4, 'Choose between 1 and 4 rooms.');
  const room = state.rooms.find(r => r.slug === body.roomSlug || (!body.roomSlug && r.name === (body.roomName || body.room)));
  requireValue(room, 'Suite not found.', 404);
  const hotel = state.hotels.find(h => h.name === room.hotelName);
  requireValue(hotel && (!body.hotelName || body.hotelName === hotel.name), 'This suite does not belong to the selected hotel.');
  requireValue(Number.isFinite(room.price) && room.price >= 100 && room.price <= 1000000, 'Suite pricing is unavailable.', 503);
  const subtotal = Math.round(room.price * 100) * dates.nights * roomsCount;
  const code = text(body.discountCode || '', 40).toUpperCase();
  const coupon = code ? (state.coupons || []).find(c => c.active && c.code.toUpperCase() === code && dates.nights >= c.minNights) : null;
  requireValue(!code || coupon, 'Promo code is invalid or does not apply to this stay.');
  const discount = coupon ? Math.round(subtotal * coupon.discountPct / 100) : 0;
  const tax = Math.round((subtotal - discount) * 0.12);
  if (body.expectedTotal !== undefined) requireValue(Number.isFinite(body.expectedTotal) && Math.round(body.expectedTotal * 100) === subtotal - discount + tax, 'The price has changed. Review the latest total before reserving.', 409);
  const guest = publicUser(user);
  return {
    ref: `NV-${crypto.randomUUID().replaceAll('-', '').slice(0, 20).toUpperCase()}`,
    guest: { name: `${guest.firstName} ${guest.lastName}`, sub: 'Direct Website', email: guest.email, phone: guest.phone },
    userEmail: guest.email, hotelName: hotel.name, hotelSlug: hotel.slug, room: room.name, roomSlug: room.slug,
    ...dates, roomsCount, subtotal: subtotal / 100, taxes: tax / 100, discountAmount: discount / 100,
    total: (subtotal - discount + tax) / 100, amountPaise: subtotal - discount + tax, currency: 'INR', pricingVersion: 2,
    discountCode: coupon?.code || '', status: mode === 'pay_at_property' ? 'Confirmed' : 'Pending', paymentStatus: 'Unpaid',
    paymentMethod: mode === 'pay_at_property' ? 'Pay at property' : 'Razorpay', refundStatus: 'None',
    holdExpiresAt: mode === 'pay_at_property' ? null : new Date(now.getTime() + 15 * 60000),
    cancellationPolicy: 'Free cancellation up to 48 hours before check-in. Online refunds are subject to bank processing times.',
    remark: text(body.remark || '', 1000), emailStatus: 'Pending',
  };
}
export function isActiveReservation(r, now) {
  return !['Cancelled', 'Checked out'].includes(r.status) && !(r.status === 'Pending' && r.holdExpiresAt && new Date(r.holdExpiresAt) <= now);
}
export function allocatedUnits(r) { return r.roomUnits?.length ? r.roomUnits : [r.roomUnit].filter(Boolean); }
export function publicReservation(r) {
  if (!r) return null;
  const { _id, __v, requestKey, orderLeaseUntil, emailLeaseUntil, ...safe } = r;
  if (safe.pricingVersion !== 2) {
    safe.subtotal = safe.total + (safe.discountAmount || 0);
    safe.taxes = Math.round(safe.total * .12);
    safe.total += safe.taxes;
    safe.pricingVersion = 2;
  }
  return safe;
}
export const CONTENT_FIELDS = ['hotels', 'rooms', 'heroSlides', 'stats', 'facilities', 'attractions', 'cities', 'luxuries', 'coupons', 'reviews', 'siteContent', 'roomUnits', 'settings'];
const SETTINGS = ['profileName', 'profileEmail', 'profileRole', 'language', 'propertyName', 'currency', 'checkInTime', 'checkOutTime', 'notifyBookings', 'notifyHousekeeping', 'notifyReviews', 'notifyReports'];
export function safeSettings(settings = {}, admin = false) {
  const fields = admin ? SETTINGS : ['propertyName', 'currency', 'checkInTime', 'checkOutTime'];
  return Object.fromEntries(fields.filter(k => settings[k] !== undefined).map(k => [k, settings[k]]));
}
export function safeState(state, admin = false) {
  const result = Object.fromEntries(CONTENT_FIELDS.filter(k => !['settings', 'notifications', 'roomUnits', 'reviews'].includes(k)).map(k => [k, state[k] ?? (k === 'siteContent' ? {} : [])]));
  result.settings = safeSettings(state.settings, admin);
  result.reviews = (state.reviews || []).filter(r => admin || r.approved).map(r => admin ? r : Object.fromEntries(Object.entries(r).filter(([k]) => !['guestEmail', 'reservationRef'].includes(k))));
  result.roomUnits = (state.roomUnits || []).map(u => admin ? u : { number: u.number, slug: u.slug, status: u.status === 'ooo' ? 'ooo' : 'clean' });
  if (admin) result.notifications = state.notifications || [];
  result.revision = state.revision || 0;
  return result;
}
function safeImage(value) {
  return typeof value === 'string' && value.length < 3500000 && (/^https:\/\//.test(value) || /^\/assets\/[\w./ -]+$/.test(value) || /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(value));
}
export function validateStatePatch(body, existing) {
  const patch = {};
  for (const key of CONTENT_FIELDS) if (body[key] !== undefined) patch[key] = body[key];
  requireValue(Object.keys(patch).length > 0, 'No supported changes supplied.');
  if (patch.settings) patch.settings = { ...safeSettings(existing.settings, true), ...safeSettings(patch.settings, true) };
  const next = { ...existing, ...patch };
  for (const key of CONTENT_FIELDS.filter(k => !['settings', 'siteContent'].includes(k))) requireValue(Array.isArray(next[key] || []) && (next[key] || []).length <= 1000 && (next[key] || []).every(item => item && typeof item === 'object' && !Array.isArray(item)), `Invalid ${key}.`);
  requireValue(next.siteContent && typeof next.siteContent === 'object' && !Array.isArray(next.siteContent) && Object.values(next.siteContent).every(value => typeof value === 'string' && value.length <= 10000), 'Invalid website content.');
  for (const key of ['hotels', 'rooms']) {
    requireValue(next[key].length > 0, `At least one ${key === 'hotels' ? 'hotel' : 'suite'} is required.`);
    const slugs = next[key].map(item => item.slug);
    requireValue(new Set(slugs).size === slugs.length && slugs.every(s => typeof s === 'string' && /^[a-z0-9-]{1,100}$/.test(s)), `Invalid or duplicate ${key} slug.`);
  }
  for (const hotel of next.hotels) {
    requireValue(text(hotel.name || '', 120) && safeImage(hotel.cardImage), 'Hotel name and valid image are required.');
    requireValue((hotel.gallery || []).every(safeImage), 'Invalid gallery image.');
    requireValue(/^https:\/\/(www\.)?google\.com\/maps[/?]/.test(hotel.mapEmbedUrl || ''), 'Use a Google Maps embed URL.');
  }
  for (const room of next.rooms) {
    requireValue(text(room.name || '', 120) && next.hotels.some(h => h.name === room.hotelName), 'Every suite must belong to an existing hotel.');
    requireValue(Number.isFinite(room.price) && room.price >= 100 && room.price <= 1000000 && safeImage(room.cardImage), 'Invalid suite price or image.');
  }
  const numbers = next.roomUnits.map(u => u.number);
  requireValue(new Set(numbers).size === numbers.length, 'Room unit numbers must be unique.');
  for (const unit of next.roomUnits) requireValue(typeof unit.number === 'string' && /^[\w-]{1,30}$/.test(unit.number) && next.rooms.some(r => r.slug === unit.slug) && ['clean', 'dirty', 'inspecting', 'occupied', 'ooo'].includes(unit.status), 'Invalid room unit.');
  for (const c of next.coupons || []) requireValue(/^[A-Z0-9_-]{1,40}$/.test(c.code) && Number.isFinite(c.discountPct) && c.discountPct >= 0 && c.discountPct <= 90 && Number.isInteger(c.minNights) && c.minNights >= 1 && typeof c.active === 'boolean', 'Invalid promo code.');
  for (const slide of next.heroSlides || []) requireValue(safeImage(slide.image), 'Invalid hero image.');
  for (const attraction of next.attractions || []) requireValue(safeImage(attraction.image), 'Invalid destination image.');
  for (const city of next.cities || []) requireValue(text(city.name || '', 80) && safeImage(city.image), 'Invalid city name or image.');
  for (const item of next.luxuries || []) requireValue(typeof item.to === 'string' && /^\/(?!\/)/.test(item.to), 'Links must point to a page on this website.');
  requireValue(next.settings.currency === 'INR' && /^\d{1,2}(:\d{2})?$/.test(next.settings.checkInTime) && Number(next.settings.checkInTime.split(':')[0]) < 24, 'Invalid currency or check-in time.');
  return patch;
}
