import * as SecureStore from "expo-secure-store";

const TOKEN_KEY = "ecochain_auth_token";

export const getToken = () => SecureStore.getItemAsync(TOKEN_KEY);
export const setToken = (token: string) => SecureStore.setItemAsync(TOKEN_KEY, token);
export const clearToken = () => SecureStore.deleteItemAsync(TOKEN_KEY);

// Android emulator reaches the host machine at 10.0.2.2. On a physical
// device over LAN, set EXPO_PUBLIC_API_URL=http://<your-lan-ip>:5000 in
// mobile/.env — same backend, same port 5000, just a different host.
const API_BASE = process.env.EXPO_PUBLIC_API_URL || "http://10.0.2.2:5000";

export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = await getToken();

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed (${res.status})`);
  }
  return res.json();
}