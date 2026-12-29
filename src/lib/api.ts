import type { AdminReservation, AdminSessionUser, DormstelAppState, GuestReview, GuestUser } from '../store/dormstelStore';

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) { super(message); this.status = status; }
}
export interface CheckoutConfig { mode: 'pay_at_property' | 'razorpay' | 'disabled'; onlineAvailable: boolean }
export interface IntegrationStatus { ready: boolean; paymentMode: string; emailEnabled: boolean; blockers: string[]; warnings: string[] }
export interface StateResponse { ok: boolean; initialized: boolean; state?: Partial<DormstelAppState> & { revision?: number }; checkout?: CheckoutConfig; integrations?: IntegrationStatus }

async function requestJson<T>(url: string, options: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, { ...options, credentials: 'same-origin', headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'Nivasa', ...options.headers }, signal: options.signal || AbortSignal.timeout(30000) });
  } catch { throw new ApiError('Unable to reach the service. Your changes have not been confirmed. Please retry.', 0); }
  let data;
  try { data = await response.json(); } catch { throw new ApiError('The service returned an unexpected response. Please retry.', response.status); }
  if (!response.ok || data.ok === false) throw new ApiError(data.error || `Request failed (${response.status}).`, response.status);
  return data as T;
}
const json = (method: string, body: unknown = {}) => ({ method, body: JSON.stringify(body) });
const refUrl = (ref: string) => `/api/reservations/${encodeURIComponent(ref)}`;
export const stayNestApi = {
  bootstrap: () => requestJson<StateResponse>('/api/bootstrap'),
  session: () => requestJson<{ ok: boolean; user: GuestUser | null; admin: AdminSessionUser | null }>('/api/session'),
  adminState: () => requestJson<StateResponse>('/api/admin/state'),
  integrations: () => requestJson<IntegrationStatus>('/api/admin/integrations'),
  seed: (payload: unknown) => requestJson<{ revision: number }>('/api/bootstrap/seed', json('POST', payload)),
  saveState: (payload: unknown) => requestJson<{ revision: number }>('/api/state', json('PUT', payload)),
  register: (payload: unknown) => requestJson<{ user: GuestUser }>('/api/auth/register', json('POST', payload)),
  login: (email: string, password: string) => requestJson<{ user: GuestUser }>('/api/auth/login', json('POST', { email, password })),
  adminLogin: (email: string, password: string) => requestJson<{ admin: AdminSessionUser }>('/api/admin/login', json('POST', { email, password })),
  logoutGuest: () => requestJson('/api/auth/logout', json('POST')),
  logoutAdmin: () => requestJson('/api/admin/logout', json('POST')),
  changeAdminPassword: (currentPassword: string, newPassword: string) => requestJson('/api/admin/password', json('POST', { currentPassword, newPassword })),
  updateProfile: (payload: GuestUser) => requestJson<{ user: GuestUser }>('/api/auth/profile', json('PUT', payload)),
  reservations: () => requestJson<{ reservations: AdminReservation[] }>('/api/reservations'),
  reservation: (ref: string) => requestJson<{ reservation: AdminReservation }>(refUrl(ref)),
  createInquiry: (payload: unknown, requestKey: string) => requestJson<{ reservation: AdminReservation }>('/api/inquiries', { ...json('POST', payload), headers: { 'Idempotency-Key': requestKey } }),
  createReservation: (payload: unknown, requestKey: string) => requestJson<{ reservation: AdminReservation }>('/api/reservations', { ...json('POST', payload), headers: { 'Idempotency-Key': requestKey } }),
  cancelReservation: (ref: string) => requestJson<{ reservation: AdminReservation }>(`${refUrl(ref)}/cancel`, json('POST')),
  updateReservation: (ref: string, partial: unknown) => requestJson<{ reservation: AdminReservation }>(refUrl(ref), json('PATCH', partial)),
  collectPayment: (ref: string) => requestJson<{ reservation: AdminReservation }>(`/api/admin/reservations/${encodeURIComponent(ref)}/collect`, json('POST')),
  refund: (ref: string) => requestJson<{ reservation: AdminReservation }>(`${refUrl(ref)}/refund`, json('POST')),
  cashRefund: (ref: string, note: string) => requestJson<{ reservation: AdminReservation }>(`/api/admin/reservations/${encodeURIComponent(ref)}/cash-refund`, json('POST', { note })),
  reconcile: (ref: string) => requestJson<{ reservation: AdminReservation }>(`${refUrl(ref)}/reconcile`, json('POST')),
  createPaymentOrder: (ref: string) => requestJson<{ mode: 'live' | 'test'; orderId: string; amount: number; currency: string; keyId: string }>('/api/payments/create-order', json('POST', { ref })),
  verifyPayment: (payload: { ref: string; razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => requestJson<{ verified: boolean; reservation: AdminReservation }>('/api/payments/verify', json('POST', payload)),
  uploadImage: (dataUrl: string) => requestJson<{ url: string; provider: string }>('/api/upload', json('POST', { dataUrl })),
  checkAvailability: (checkIn: string, checkOut: string) => requestJson<{ ok: boolean; bookedUnits: string[]; bookedByRoom: Record<string, number>; availableByRoom: Record<string, number> }>(`/api/availability?checkIn=${encodeURIComponent(checkIn)}&checkOut=${encodeURIComponent(checkOut)}`),
  submitReview: (payload: unknown) => requestJson<{ review: GuestReview }>('/api/reviews', json('POST', payload)),
  markNotificationsRead: () => requestJson('/api/admin/notifications/read', json('POST')),
  sendBookingEmail: (ref: string) => requestJson<{ sent: boolean; pending?: boolean; disabled?: boolean }>(`${refUrl(ref)}/email`, json('POST')),
};
