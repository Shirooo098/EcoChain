
import { z } from "zod";
import type { RedemptionRecord } from "@/components/inventory/redemptions-data-table";

const summarySchema = z.object({ total: z.number(), pendingClaims: z.number(), totalPoints: z.number() });

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

export type RedemptionStatus = "pending_pickup" | "collected" | "cancelled";

export interface RedemptionFilters {
  search: string;
  status: RedemptionStatus | "all";
  startDate: string;
  endDate: string;
}

export interface RedemptionPage {
  rows: RedemptionRecord[];
  total: number;
  pendingClaims: number;
  totalPoints: number;
}

export async function fetchAdminRedemptions({
  limit,
  offset,
  search,
  status,
  startDate,
  endDate,
}: RedemptionFilters & { limit: number; offset: number }): Promise<RedemptionPage> {
  const query = new URLSearchParams({ limit: String(limit), offset: String(offset) });

  if (search) query.set("search", search);

  if (status !== "all") query.set("status", status);

  if (startDate) query.set("startDate", startDate);

  if (endDate) query.set("endDate", endDate);

  const url = `${API_BASE_URL}/api/v1/admin/redemptions?${query}`;

  const response = await fetch(url, {
    method: "GET",
    credentials: "include",
    headers: {
      Accept: "application/json",
    },
  });

  const contentType = response.headers.get("content-type") ?? "";

  if (!contentType.includes("application/json")) {
    throw new Error(
      `API returned a non-JSON response (${response.status}). Check ${url} and verify that the backend route exists.`
    );
  }

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.error || `Failed to load redemptions (${response.status})`
    );
  }

  const summary = summarySchema.safeParse(result);

  if (!Array.isArray(result.data) || !summary.success) {
    throw new Error("Invalid API response: expected { data: [...], total, pendingClaims, totalPoints }.");
  }

  return { rows: result.data as RedemptionRecord[], ...summary.data };
}

// CSV export covers every record matching the filters, not just the visible page.
export async function fetchAllAdminRedemptions(filters: RedemptionFilters): Promise<RedemptionRecord[]> {
  const limit = 100;
  // Keyed by id: a redemption created mid-export shifts later pages down by one row.
  const rows = new Map<string, RedemptionRecord>();

  for (let offset = 0; ; offset += limit) {
    const page = await fetchAdminRedemptions({ ...filters, limit, offset });

    for (const row of page.rows) rows.set(row.id, row);

    if (page.rows.length < limit) return [...rows.values()];
  }
}

// Nothing persists an expired status: a missed pickup stays pending_pickup past its deadline.
export function displayStatus(r: Pick<RedemptionRecord, "status" | "expiresAt">, now = new Date()): string {
  return r.status === "pending_pickup" && r.expiresAt && new Date(r.expiresAt) <= now ? "expired" : r.status;
}

export function exportCSV(rows: RedemptionRecord[]) {
  const headers = [
    "Redemption ID",
    "Claim Code",
    "User ID",
    "Name",
    "Email",
    "Phone",
    "Rewards",
    "Total Quantity",
    "Total Points",
    "Status",
    "Pickup Location",
    "Redeemed At",
    "Expires At",
    "Processed By",
    "Processed At",
    "Rejection Reason",
  ];

  const values = rows.map((r) => [
    r.id,
    r.claimCode,
    r.userId,
    r.userName,
    r.userEmail,
    r.userPhone ?? "",
    r.items.map((i) => `${i.title} x${i.quantity}`).join("; "),
    r.items.reduce((sum, i) => sum + i.quantity, 0),
    r.totalPoints,
    displayStatus(r),
    r.pickupLocation ?? "",
    r.redeemedAt,
    r.expiresAt ?? "",
    r.processedByName ?? r.processedBy ?? "",
    r.processedAt ?? "",
    r.rejectionReason ?? "",
  ]);

  // Escape formulas so spreadsheet applications do not execute
  // potentially malicious values from user-controlled fields.
  const escapeCSV = (value: unknown) => {
    let text = String(value ?? "");

    if (/^[\s]*[=+\-@]/.test(text)) text = "'" + text;

    return `"${text.replace(/"/g, '""')}"`;
  };

  const csv = [headers, ...values]
    .map((row) => row.map(escapeCSV).join(","))
    .join("\r\n");

  const blob = new Blob(["\uFEFF", csv], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `ecochain-redemptions-${new Date().toISOString().slice(0, 10)}.csv`;
  anchor.click();
  URL.revokeObjectURL(url);
}
