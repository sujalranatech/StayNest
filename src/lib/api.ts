const ADMIN_TOKEN_KEY = "staynest_admin_token_v1";

export function getAdminToken(): string {
  try {
    return localStorage.getItem(ADMIN_TOKEN_KEY) || "";
  } catch {
    return "";
  }
}

export function setAdminToken(token: string) {
  try {
    if (token) localStorage.setItem(ADMIN_TOKEN_KEY, token);
  } catch {
    // ignore
  }
}

export function clearAdminToken() {
  try {
    localStorage.removeItem(ADMIN_TOKEN_KEY);
  } catch {
    // ignore
  }
}

async function requestJson<T>(url: string, options?: RequestInit, useAdminAuth = false): Promise<T> {
  const token = useAdminAuth ? getAdminToken() : "";
  const res = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options?.headers || {}),
    },
    ...options,
  });
  const data = await res.json();
  if (!res.ok && data && typeof data === "object" && "ok" in data) {
    return data as T;
  }
  if (!res.ok) {
    throw new Error((data && data.error) || `Request failed with status ${res.status}`);
  }
  return data as T;
}

export const stayNestApi = {
  bootstrap: () =>
    requestJson<{ ok: boolean; initialized: boolean; state?: Record<string, unknown> }>(
      "/api/bootstrap"
    ),

  seed: (payload: Record<string, unknown>) =>
    requestJson<{ ok: boolean; seeded: boolean }>("/api/bootstrap/seed", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  saveState: (payload: Record<string, unknown>) =>
    requestJson<{ ok: boolean }>(
      "/api/state",
      {
        method: "PUT",
        body: JSON.stringify(payload),
      },
      true
    ),

  register: (payload: Record<string, unknown>) =>
    requestJson<{ ok: boolean; user?: Record<string, unknown>; token?: string; error?: string }>(
      "/api/auth/register",
      {
        method: "POST",
        body: JSON.stringify(payload),
      }
    ),

  login: (email: string, password: string) =>
    requestJson<{ ok: boolean; user?: Record<string, unknown>; token?: string; error?: string }>(
      "/api/auth/login",
      {
        method: "POST",
        body: JSON.stringify({ email, password }),
      }
    ),

  adminLogin: (email: string, password: string) =>
    requestJson<{
      ok: boolean;
      admin?: { email: string; name: string; role: string };
      token?: string;
      error?: string;
    }>("/api/admin/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  createReservation: (reservation: Record<string, unknown>) =>
    requestJson<{ ok: boolean; reservation?: Record<string, unknown>; error?: string }>(
      "/api/reservations",
      {
        method: "POST",
        body: JSON.stringify(reservation),
      }
    ),

  payReservation: (ref: string, paymentMethod: string, paymentId: string) =>
    requestJson<{ ok: boolean }>(`/api/reservations/${encodeURIComponent(ref)}/pay`, {
      method: "POST",
      body: JSON.stringify({ paymentMethod, paymentId }),
    }),

  cancelReservation: (ref: string) =>
    requestJson<{ ok: boolean }>(`/api/reservations/${encodeURIComponent(ref)}/cancel`, {
      method: "POST",
    }),

  updateReservation: (ref: string, partial: Record<string, unknown>) =>
    requestJson<{ ok: boolean }>(
      `/api/reservations/${encodeURIComponent(ref)}`,
      {
        method: "PATCH",
        body: JSON.stringify(partial),
      },
      true
    ),

  deleteReservation: (ref: string) =>
    requestJson<{ ok: boolean }>(
      `/api/reservations/${encodeURIComponent(ref)}`,
      {
        method: "DELETE",
      },
      true
    ),

  createPaymentOrder: (amount: number, receipt: string) =>
    requestJson<{
      ok: boolean;
      mode?: string;
      orderId?: string;
      amount?: number;
      currency?: string;
      keyId?: string;
    }>("/api/payments/create-order", {
      method: "POST",
      body: JSON.stringify({ amount, receipt }),
    }),

  verifyPayment: (payload: {
    ref: string;
    razorpay_order_id?: string;
    razorpay_payment_id?: string;
    razorpay_signature?: string;
    paymentMethod?: string;
  }) =>
    requestJson<{ ok: boolean; verified?: boolean }>("/api/payments/verify", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  uploadImage: (dataUrl: string) =>
    requestJson<{ ok: boolean; url?: string; provider?: string }>(
      "/api/upload",
      {
        method: "POST",
        body: JSON.stringify({ dataUrl }),
      },
      true
    ),

  checkAvailability: (checkIn: string, checkOut: string) =>
    requestJson<{
      ok: boolean;
      bookedUnits?: string[];
      bookedByRoom?: Record<string, number>;
    }>(
      `/api/availability?checkIn=${encodeURIComponent(checkIn)}&checkOut=${encodeURIComponent(checkOut)}`
    ),

  submitReview: (payload: {
    hotelSlug: string;
    guestName: string;
    guestEmail?: string;
    rating: number;
    comment: string;
  }) =>
    requestJson<{ ok: boolean; review?: Record<string, unknown>; error?: string }>("/api/reviews", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  sendBookingEmail: (ref: string) =>
    requestJson<{ ok: boolean; sent?: boolean; to?: string }>(
      `/api/reservations/${encodeURIComponent(ref)}/email`,
      { method: "POST" }
    ),
};
