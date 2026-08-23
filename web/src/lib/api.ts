const API_BASE = `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/v1`

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message || body.error || `Request failed: ${res.status}`);
  }

  return res.json();
}

export const api = {
  getUsers: () =>
    apiFetch<{ success: boolean; users: import("@/types/user").UserEntry[] }>("/users"),

  updateUserRole: (userId: string, newRole: string) =>
    apiFetch(`/admin/users/${userId}/governance-action`, {
      method: "POST",
      body: JSON.stringify({ newRole, revokeReason: "Role changed via User Management" }),
    }),

  toggleUserBan: (userId: string, banned: boolean, banReason?: string, banExpiresIn?: number) =>
    apiFetch(`/admin/users/${userId}/ban`, {
      method: "PATCH",
      body: JSON.stringify({ banned, banReason, banExpiresIn }),
    }),

  deleteUser: (userId: string) =>
    apiFetch(`/admin/users/${userId}`, { method: "DELETE" }),

  logAuditEvent: (event: { actionType: string; action: string; target: string }) =>
    apiFetch("/audit-log", { method: "POST", body: JSON.stringify(event) }),

  getAuditLog: () =>
    apiFetch<{ success: boolean; entries: import("@/types/audit").AuditLogEntry[] }>("/audit-log"),

  getKiosks: () =>
  apiFetch<{ id: string; name: string; address: string; latitude: number | null; longitude: number | null }[]>("/kiosks"),

  getPointsDistributed: () =>
  apiFetch<{ success: boolean; totalPointsDistributed: number }>("/admin/points-distributed"),
}