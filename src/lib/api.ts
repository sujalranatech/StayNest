export interface ApiResponse<T = unknown> {
  ok: boolean;
  error?: string;
  [key: string]: unknown;
  data?: T;
}

async function requestJson<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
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
    requestJson<{ ok: boolean }>("/api/state", {
      method: "PUT",
      body: JSON.stringify(payload),
    }),

  register: (payload: Record<string, unknown>) =>
    requestJson<{ ok: boolean; user?: Record<string, unknown>; error?: string }>(
      "/api/auth/register",
      {
        method: "POST",
        body: JSON.stringify(payload),
      }
    ),

  login: (email: string, password: string) =>
    requestJson<{ ok: boolean; user?: Record<string, unknown>; error?: string }>(
      "/api/auth/login",
      {
        method: "POST",
        body: JSON.stringify({ email, password }),
      }
    ),

  adminLogin: (email: string, password: string) =>
    requestJson<{ ok: boolean; admin?: { email: string; name: string; role: string }; error?: string }>(
      "/api/admin/login",
      {
        method: "POST",
        body: JSON.stringify({ email, password }),
      }
    ),

  createReservation: (reservation: Record<string, unknown>) =>
    requestJson<{ ok: boolean }>("/api/reservations", {
      method: "POST",
      body: JSON.stringify(reservation),
    }),

  updateReservation: (ref: string, partial: Record<string, unknown>) =>
    requestJson<{ ok: boolean }>(`/api/reservations/${encodeURIComponent(ref)}`, {
      method: "PATCH",
      body: JSON.stringify(partial),
    }),

  deleteReservation: (ref: string) =>
    requestJson<{ ok: boolean }>(`/api/reservations/${encodeURIComponent(ref)}`, {
      method: "DELETE",
    }),
};
