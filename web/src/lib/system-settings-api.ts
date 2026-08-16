import type {
  GeneralSettings,
  NotificationPreferences,
  MaintenanceSettings,
  AccessSettings,
  SystemSettingsResponse,
} from "@/types/system-settings";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:5000";
const SYSTEM_SETTINGS_URL = `${API_URL}/api/v1/system-settings`;

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${SYSTEM_SETTINGS_URL}${path}`, {
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    ...init,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new Error(body?.message ?? `Request failed: ${res.status}`);
  }

  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

export function getSystemSettings() {
  return request<SystemSettingsResponse>("/");
}

export function updateGeneralSettings(values: GeneralSettings) {
  return request<GeneralSettings>("/general", {
    method: "PUT",
    body: JSON.stringify(values),
  });
}

export function updateNotificationPreferences(values: NotificationPreferences) {
  return request<NotificationPreferences>("/notifications", {
    method: "PUT",
    body: JSON.stringify(values),
  });
}

export function updateMaintenanceSettings(values: MaintenanceSettings) {
  return request<MaintenanceSettings>("/maintenance", {
    method: "PUT",
    body: JSON.stringify(values),
  });
}

export function updateAccessSettings(values: AccessSettings) {
  return request<AccessSettings>("/access", {
    method: "PUT",
    body: JSON.stringify(values),
  });
}

export function revokeAllOtherSessions() {
  return request<void>("/security/revoke-sessions", { method: "POST" });
}

export function resetDemoData() {
  return request<void>("/danger-zone/reset-demo-data", { method: "POST" });
}