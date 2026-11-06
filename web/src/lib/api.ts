import { z } from "zod";
import type { LeaderboardResponse } from "@/types/leaderboard";
import type { AuditActionType, AuditActorRole, AuditLogEntry } from "@/types/audit";
import type { Role } from "@/types/auth";
import type { Kiosk, KioskInput } from "@/types/kiosk";
import type { UserEntry, UserStatus } from "@/types/user";

const API_BASE = `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/v1`;

const roleSchema = z.enum(["user", "moderator", "admin"]);
const banReasonSchema = z.string().trim().min(3).max(500);

const banDurationSchema = z.union([
  z.literal(60 * 60 * 24),
  z.literal(60 * 60 * 24 * 7),
  z.literal(60 * 60 * 24 * 30),
]);

const userIdSchema = z.string().trim().min(1).max(128);

const leaderboardResponseSchema = z.object({
  users: z.array(z.object({
    id: z.string(), name: z.string(), username: z.string().nullable(),
    barangay: z.string().nullable(), avatar: z.string().nullable(), points: z.number(),
    rank: z.number().int().nonnegative(), isSelf: z.boolean(),
  })),
  hasMore: z.boolean(),
});

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  }).catch((err) => {
    throw new Error("Can't reach the EcoLekta server. Check your connection and try again.", { cause: err });
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(
      body.message || body.error || `The server couldn't complete this request (error ${res.status}). Try again.`,
    );
  }

  return res.json();
}

// Drops empty values so optional filters are omitted rather than sent blank (the API rejects blanks for enum filters).
function toQueryString(query: Record<string, string | number | readonly string[] | undefined>) {
  const searchParams = new URLSearchParams();

  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === "" || (Array.isArray(value) && value.length === 0)) continue;
    searchParams.set(key, Array.isArray(value) ? value.join(",") : String(value));
  }

  const suffix = searchParams.toString();

  return suffix ? `?${suffix}` : "";
}

export const api = {
  getKiosks: () => apiFetch<{ kiosks: Kiosk[] }>("/admin/kiosks"),
  createKiosk: (input: KioskInput) =>
    apiFetch<{ kiosk: Kiosk; apiKey: string }>("/admin/kiosks", {
      method: "POST",
      body: JSON.stringify(input),
    }),
  updateKiosk: (id: string, input: KioskInput) =>
    apiFetch<{ kiosk: Kiosk }>(`/admin/kiosks/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(input),
    }),
  retireKiosk: (id: string) =>
    apiFetch<{ id: string }>(`/admin/kiosks/${encodeURIComponent(id)}`, { method: "DELETE" }),
  getKioskQuarantine: () =>
    apiFetch<{
      reservations: Array<{
        id: string;
        kioskId: string;
        status: string;
        createdAt: string;
      }>;
    }>("/kiosk/quarantine"),
  retryKioskReservation: (reservationId: string) =>
    apiFetch(`/kiosk/quarantine/${reservationId}/retry`, { method: "POST" }),
  rejectKioskReservation: (reservationId: string, reason: string) =>
    apiFetch(`/kiosk/quarantine/${reservationId}/reject`, {
      method: "POST",
      body: JSON.stringify({ reason }),
    }),
  getUsers: (params: {
    limit: number;
    offset: number;
    search?: string;
    barangay?: string;
    role?: readonly Role[];
    status?: readonly UserStatus[];
  }) =>
    apiFetch<{ success: boolean; total: number; users: UserEntry[] }>(
      `/admin/users${toQueryString(params)}`,
    ),
  getLeaderboard: async (offset = 0, limit = 50): Promise<LeaderboardResponse> => {
    const response = await apiFetch<unknown>(`/admin/leaderboard?offset=${offset}&limit=${limit}`);

    return leaderboardResponseSchema.parse(response);
  },

  updateUserRole: (userId: string, newRole: string) => {
    const validatedUserId = userIdSchema.parse(userId);
    const role = roleSchema.parse(newRole);

    return apiFetch(`/admin/users/${encodeURIComponent(validatedUserId)}/governance-action`, {
      method: "POST",
      body: JSON.stringify({
        newRole: role,
        revokeReason: "Role changed via User Management",
      }),
    });
  },

  toggleUserBan: (
    userId: string,
    banned: boolean,
    banReason?: string,
    banExpiresIn?: number,
  ) => {
    const validatedUserId = userIdSchema.parse(userId);

    if (banned) {
      banReasonSchema.parse(banReason);

      if (banExpiresIn !== undefined) banDurationSchema.parse(banExpiresIn);
    }

    return apiFetch(`/admin/users/${encodeURIComponent(validatedUserId)}/ban`, {
      method: "PATCH",
      body: JSON.stringify({ banned, banReason, banExpiresIn }),
    });
  },

  deleteUser: (userId: string) =>
    apiFetch(`/admin/users/${encodeURIComponent(userIdSchema.parse(userId))}`, { method: "DELETE" }),

  getAuditLog: (params: {
    limit?: number;
    offset?: number;
    search?: string;
    actionType?: AuditActionType;
    role?: AuditActorRole;
    signal?: AbortSignal;
  } = {}) => {
    const { signal, ...query } = params;

    return apiFetch<{ success: boolean; entries: AuditLogEntry[]; hasMore?: boolean; total: number }>(
      `/admin/audit-log${toQueryString(query)}`,
      { signal },
    );
  },
};
