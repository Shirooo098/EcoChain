import { z } from "zod";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

export const claimCodeSchema = z.string().trim().min(1).max(128);
export const redemptionIdSchema = z.string().uuid();
export const rejectionReasonSchema = z.string().trim().min(3).max(500);

async function adminRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    credentials: "include",
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
  }).catch((err) => {
    throw new Error("Can't reach the EcoLekta server. Check your connection and try again.", { cause: err });
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `The server couldn't complete this request (error ${res.status}). Try again.`);
  }

  return res.json();
}

interface BackendScanResponse {
  redemption: { id: string; claimCode: string; status: string; totalPoints: number; createdAt: string };
  user: { id: string; name: string; email: string } | null;
  items: { rewardId: string; title: string; quantity: number; pointsPerItem: number; subtotalPoints: number }[];
}

interface BackendRecentRedemption {
  id: string;
  claimCode: string;
  status: string;
  totalPoints: number;
  createdAt: string;
  processedByName?: string;
  rejectionReason?: string;
  memberName: string;
  items: { rewardId: string; title: string; quantity: number; pointsPerItem: number; subtotalPoints: number }[];
}



const STATUS_MAP: Record<string, import("../types/transaction").TransactionStatus> = {
  pending_pickup: "pending",
  collected: "verified",
  cancelled: "rejected",
  expired: "expired",
};

function toTransactionRecord(data: BackendScanResponse | { redemption: any }): import("../types/transaction").TransactionRecord {
  const r = data.redemption;
  const items = "items" in data ? data.items : [];
  const userInfo = "user" in data ? data.user : null;

  return {
    id: r.id,
    claimCode: r.claimCode,
    memberName: userInfo?.name ?? "Unknown",
    memberEmail: userInfo?.email ?? "",
    items,
    pointsCost: r.totalPoints,
    requestedAt: r.createdAt ?? r.redeemedAt ?? new Date().toISOString(),
    status: STATUS_MAP[r.status] ?? "pending",
    verifiedBy: r.processedByName ?? undefined,
    rejectionReason: r.rejectionReason ?? undefined,
  };
}

export async function scanRedemption(claimCode: string) {
  const validatedClaimCode = claimCodeSchema.parse(claimCode);

  const data = await adminRequest<BackendScanResponse>(
    `/api/v1/admin/redemptions/scan/${encodeURIComponent(validatedClaimCode)}`,
  );

  return toTransactionRecord(data);
}

export async function confirmRedemption(id: string) {
  const data = await adminRequest<{ redemption: any }>(`/api/v1/admin/redemptions/${encodeURIComponent(redemptionIdSchema.parse(id))}/confirm`, {
    method: "POST",
  });

  return toTransactionRecord(data);
}

export async function rejectRedemption(id: string, reason: string) {
  const data = await adminRequest<{ redemption: any }>(`/api/v1/admin/redemptions/${encodeURIComponent(redemptionIdSchema.parse(id))}/reject`, {
    method: "POST",
    body: JSON.stringify({ reason: rejectionReasonSchema.parse(reason) }),
  });

  return toTransactionRecord(data);
} 

export async function fetchRecentRedemptions(): Promise<import("../types/transaction").TransactionRecord[]> {
  const rows = await adminRequest<BackendRecentRedemption[]>("/api/v1/admin/redemptions/processed")

  return rows.map((r) => ({
    id: r.id,
    claimCode: r.claimCode,
    memberName: r.memberName,
    memberEmail: "",
    items: r.items,
    pointsCost: r.totalPoints,
    requestedAt: r.createdAt,
    status: STATUS_MAP[r.status] ?? "pending",
    verifiedBy: r.processedByName,
    rejectionReason: r.rejectionReason,
  }))
}
