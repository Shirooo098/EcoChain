import { getStoredToken } from "./token-store";

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code?: string,
  ) {
    super(message);
  }
}

// Android emulator reaches the host machine at 10.0.2.2. On a physical
// device over LAN, set EXPO_PUBLIC_API_URL=http://<your-lan-ip>:5000 in
// mobile/.env — same backend, same port 5000, just a different host.
export const API_BASE = process.env.EXPO_PUBLIC_API_URL || "http://10.0.2.2:5000";

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const token = await getStoredToken();

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    credentials: "omit",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new ApiError(
      body.message || body.error || `Request failed (${res.status})`,
      res.status,
      typeof body.code === "string" ? body.code : undefined,
    );
  }

  return res.json();
}
