
import { useMemo, useState } from "react";
import {
  Download,
  Search,
  Eye,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import { Input } from "@/components/ui/input";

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
  data: RedemptionRecord[];
};

const PAGE_SIZE = 10;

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
  return status.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

function statusColor(status: string) {
  switch (status.toLowerCase()) {
    case "completed":
    case "claimed":
    case "picked_up":
      return "bg-emerald-500/10 text-emerald-400";
    case "pending_pickup":
    case "pending":
      return "bg-amber-500/10 text-amber-400";
    case "rejected":
    case "cancelled":
    case "expired":
      return "bg-red-500/10 text-red-400";
    default:
      return "bg-slate-500/10 text-slate-400";
  }
}

function exportCSV(rows: RedemptionRecord[]) {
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
    r.status,
    r.pickupLocation ?? "",
    r.redeemedAt,
    r.expiresAt ?? "",
    r.processedByName ?? r.processedBy ?? "",
    r.processedAt ?? "",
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

export function RedemptionsDataTable({ data }: Props) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<RedemptionRecord | null>(null);

  const statuses = useMemo(
    () => [...new Set(data.map((r) => r.status))].sort(),
    [data]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();

    return data
      .filter((r) => {
        const searchable = [
          r.id,
          r.claimCode,
          r.userId,
          r.userName,
          r.userEmail,
          r.userPhone,
          ...r.items.map((i) => i.title),
        ].join(" ").toLowerCase();

        const localDate = new Intl.DateTimeFormat("en-CA", {
          timeZone: "Asia/Manila",
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
        }).format(new Date(r.redeemedAt));

        return (
          (!q || searchable.includes(q)) &&
          (status === "all" || r.status === status) &&
          (!startDate || localDate >= startDate) &&
          (!endDate || localDate <= endDate)
        );
      })
      .sort(
        (a, b) =>
          new Date(b.redeemedAt).getTime() -
          new Date(a.redeemedAt).getTime()
      );
  }, [data, query, status, startDate, endDate]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);

  const visible = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const totalPoints = filtered.reduce((sum, r) => sum + r.totalPoints, 0);
  const pending = filtered.filter((r) => r.status === "pending_pickup").length;

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          ["Total Redemptions", filtered.length],
          ["Pending Pickup", pending],
          ["Total Points Redeemed", totalPoints.toLocaleString()],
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
            placeholder="Search name, claim code, reward..."
            value={query}
            onChange={(e) => { setQuery(e.target.value); setPage(1); }}
            className="pl-9"
          />
        </div>

        <select
          className="h-10 rounded-md border bg-background px-3 text-sm"
          value={status}
          onChange={(e) => { setStatus(e.target.value); setPage(1); }}
        >
          <option value="all">All Statuses</option>
          {statuses.map((s) => (
            <option key={s} value={s}>{statusLabel(s)}</option>
          ))}
        </select>

        <Input
          type="date"
          aria-label="Start date"
          value={startDate}
          onChange={(e) => { setStartDate(e.target.value); setPage(1); }}
          className="w-auto"
        />
        <Input
          type="date"
          aria-label="End date"
          value={endDate}
          onChange={(e) => { setEndDate(e.target.value); setPage(1); }}
          className="w-auto"
        />

        <button
          onClick={() => exportCSV(filtered)}
          className="flex h-10 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground"
        >
          <Download className="size-4" />
          Export CSV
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
                <td className="px-4 py-4 font-semibold text-emerald-400">
                  {r.totalPoints.toLocaleString()} pts
                </td>
                <td className="px-4 py-4">
                  <span className={`rounded-full px-2.5 py-1 text-xs ${statusColor(r.status)}`}>
                    {statusLabel(r.status)}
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

      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">
          Showing {visible.length} of {filtered.length} records
        </span>
        <div className="flex items-center gap-3">
          <button
            disabled={currentPage === 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="rounded-md border p-2 disabled:opacity-40"
            aria-label="Previous page"
          >
            <ChevronLeft className="size-4" />
          </button>
          Page {currentPage} of {totalPages}
          <button
            disabled={currentPage >= totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="rounded-md border p-2 disabled:opacity-40"
            aria-label="Next page"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
      </div>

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
                ["Status", statusLabel(selected.status)],
                ["Total Points", `${selected.totalPoints} pts`],
                ["Pickup Location", selected.pickupLocation],
                ["Redeemed At", formatDate(selected.redeemedAt)],
                ["Expires At", formatDate(selected.expiresAt)],
                ["Processed By", selected.processedByName],
                ["Processor ID", selected.processedBy],
                ["Processed At", formatDate(selected.processedAt)],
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
