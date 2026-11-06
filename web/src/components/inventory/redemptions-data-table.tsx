
import { useState } from "react";
import { Download, Search, Eye } from "lucide-react";

import { Input } from "@/components/ui/input";
import { TablePagination } from "@/components/ui/table-pagination";
import { displayStatus, type RedemptionFilters, type RedemptionPage, type RedemptionStatus } from "@/lib/redemptions";

export type RedemptionRecord = {
  id: string;
  claimCode: string;
  userId: string;
  userName: string;
  userEmail: string;
  userPhone: string | null;
  totalPoints: number;
  status: string;
  pickupLocation: string | null;
  redeemedAt: string;
  expiresAt: string | null;
  processedBy: string | null;
  processedByName: string | null;
  processedAt: string | null;
  rejectionReason: string | null;
  items: {
    id: string;
    rewardId: string | null;
    title: string;
    category: string | null;
    points: number;
    quantity: number;
    image: string | null;
  }[];
};

type Props = {
  data: RedemptionPage;
  filters: RedemptionFilters;
  onFiltersChange: (filters: RedemptionFilters) => void;
  page: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onExport: () => void;
  exporting: boolean;
};

const STATUS_OPTIONS: RedemptionStatus[] = ["pending_pickup", "collected", "cancelled"];

function formatDate(value: string | null) {
  if (!value) return "—";
  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleString("en-PH", {
        timeZone: "Asia/Manila",
        dateStyle: "medium",
        timeStyle: "short",
      });
}

function statusLabel(status: string) {
  // Glossary name for the stored pending_pickup state.
  if (status === "pending_pickup") return "Pending Claim";

  return status.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

function statusColor(status: string) {
  switch (status.toLowerCase()) {
    case "completed":
    case "claimed":
    case "picked_up":
      return "bg-success/10 text-success";
    case "pending_pickup":
    case "pending":
      return "bg-warning/10 text-warning";
    case "rejected":
    case "cancelled":
    case "expired":
      return "bg-destructive/10 text-destructive";
    default:
      return "bg-muted text-muted-foreground";
  }
}

export function RedemptionsDataTable({
  data,
  filters,
  onFiltersChange,
  page,
  pageSize,
  onPageChange,
  onExport,
  exporting,
}: Props) {
  const [selected, setSelected] = useState<RedemptionRecord | null>(null);
  const visible = data.rows;
  const update = (patch: Partial<RedemptionFilters>) => onFiltersChange({ ...filters, ...patch });

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          ["Total Redemptions", data.total.toLocaleString()],
          ["Pending Claim", data.pendingClaims.toLocaleString()],
          ["Total Points Redeemed", data.totalPoints.toLocaleString()],
        ].map(([label, value]) => (
          <div key={label} className="rounded-xl border bg-card p-5">
            <p className="text-sm text-muted-foreground">{label}</p>
            <p className="mt-2 text-2xl font-bold">{value}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-52 flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            aria-label="Search redemptions"
            placeholder="Search name, claim code, reward..."
            maxLength={100}
            value={filters.search}
            onChange={(e) => update({ search: e.target.value })}
            className="pl-9"
          />
        </div>

        <select
          aria-label="Filter by status"
          className="h-10 rounded-md border bg-background px-3 text-sm"
          value={filters.status}
          onChange={(e) => update({ status: STATUS_OPTIONS.find((s) => s === e.target.value) ?? "all" })}
        >
          <option value="all">All Statuses</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>{statusLabel(s)}</option>
          ))}
        </select>

        <Input
          type="date"
          aria-label="Start date"
          value={filters.startDate}
          min="2000-01-01"
          max={filters.endDate || "9999-12-31"}
          onChange={(e) => update({ startDate: e.target.value })}
          className="w-auto"
        />
        <Input
          type="date"
          aria-label="End date"
          value={filters.endDate}
          min={filters.startDate || "2000-01-01"}
          max="9999-12-31"
          onChange={(e) => update({ endDate: e.target.value })}
          className="w-auto"
        />

        <button
          onClick={onExport}
          disabled={exporting || data.total === 0}
          className="flex h-10 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground disabled:opacity-50"
        >
          <Download className="size-4" />
          {exporting ? "Exporting…" : "Export CSV"}
        </button>
      </div>

      <div className="overflow-x-auto rounded-xl border">
        <table className="w-full min-w-[1150px] text-sm">
          <thead className="bg-muted/60 text-muted-foreground">
            <tr className="border-b">
              {[
                "Claim Code", "User", "Rewards", "Qty",
                "Points", "Status", "Pickup Location",
                "Redeemed At", "Processed By", "Actions",
              ].map((h) => (
                <th key={h} className="px-4 py-4 text-left font-medium">
                  {h}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {visible.map((r) => (
              <tr key={r.id} className="border-b hover:bg-muted/30">
                <td className="px-4 py-4 font-mono text-xs">{r.claimCode}</td>
                <td className="px-4 py-4">
                  <div className="font-medium">{r.userName}</div>
                  <div className="text-xs text-muted-foreground">{r.userEmail}</div>
                </td>
                <td className="max-w-48 px-4 py-4">
                  <div className="truncate" title={r.items.map(i => i.title).join(", ")}>
                    {r.items.map((i) => i.title).join(", ") || "—"}
                  </div>
                </td>
                <td className="px-4 py-4">
                  {r.items.reduce((sum, i) => sum + i.quantity, 0)}
                </td>
                <td className="px-4 py-4 font-semibold text-success">
                  {r.totalPoints.toLocaleString()} pts
                </td>
                <td className="px-4 py-4">
                  <span className={`rounded-full px-2.5 py-1 text-xs ${statusColor(displayStatus(r))}`}>
                    {statusLabel(displayStatus(r))}
                  </span>
                </td>
                <td className="px-4 py-4">{r.pickupLocation || "—"}</td>
                <td className="px-4 py-4 whitespace-nowrap">{formatDate(r.redeemedAt)}</td>
                <td className="px-4 py-4">{r.processedByName || "—"}</td>
                <td className="px-4 py-4">
                  <button
                    onClick={() => setSelected(r)}
                    className="flex items-center gap-1 rounded-md border px-3 py-1.5 hover:bg-accent"
                  >
                    <Eye className="size-4" /> Details
                  </button>
                </td>
              </tr>
            ))}

            {visible.length === 0 && (
              <tr>
                <td colSpan={10} className="px-4 py-16 text-center text-muted-foreground">
                  No redemption records found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <TablePagination page={page} pageSize={pageSize} total={data.total} onPageChange={onPageChange} />

      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          role="presentation"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setSelected(null);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="redemption-detail-title"
            className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-xl border bg-background p-6 shadow-xl"
          >
            <div className="mb-5 flex items-center justify-between">
              <h2 id="redemption-detail-title" className="text-lg font-semibold">
                Redemption Details
              </h2>
              <button onClick={() => setSelected(null)} className="rounded-md border px-3 py-1">
                Close
              </button>
            </div>

            <div className="grid gap-4 text-sm sm:grid-cols-2">
              {[
                ["Redemption ID", selected.id],
                ["Claim Code", selected.claimCode],
                ["User ID", selected.userId],
                ["User", selected.userName],
                ["Email", selected.userEmail],
                ["Phone", selected.userPhone],
                ["Status", statusLabel(displayStatus(selected))],
                ["Total Points", `${selected.totalPoints} pts`],
                ["Pickup Location", selected.pickupLocation],
                ["Redeemed At", formatDate(selected.redeemedAt)],
                ["Expires At", formatDate(selected.expiresAt)],
                ["Processed By", selected.processedByName],
                ["Processor ID", selected.processedBy],
                ["Processed At", formatDate(selected.processedAt)],
                ...(selected.status === "cancelled" ? [["Rejection Reason", selected.rejectionReason]] : []),
              ].map(([label, value]) => (
                <div key={label} className="break-words">
                  <div className="text-muted-foreground">{label}</div>
                  <div className="mt-1 font-medium">{value || "—"}</div>
                </div>
              ))}
            </div>

            <h3 className="mb-3 mt-6 font-semibold">Redeemed Items</h3>
            <div className="space-y-2">
              {selected.items.map((item) => (
                <div key={item.id} className="flex justify-between gap-4 rounded-lg border p-3 text-sm">
                  <div>
                    <div className="font-medium">{item.title}</div>
                    <div className="text-muted-foreground">
                      {item.category || "Uncategorized"} · Qty: {item.quantity}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Reward ID: {item.rewardId || "Unavailable"}
                    </div>
                  </div>
                  <div className="font-semibold whitespace-nowrap">
                    {(item.points * item.quantity).toLocaleString()} pts
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
