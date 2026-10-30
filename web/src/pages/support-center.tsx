
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  Headset,
  Mail,
  Clock3,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  ExternalLink,
  MessageSquare,
  Paperclip,
  Send,
  X,
} from "lucide-react";

import { Drawer, DrawerContent, DrawerTitle } from "@/components/ui/drawer";
import { ConfirmActionDialog } from "@/components/user-management/confirm-action-dialog";
import { PageShell } from "@/components/layout/page-shell";
import { TableSkeleton } from "@/components/loading/skeletons";

type ProblemType =
  | "wrong-points"
  | "app-bug"
  | "account-issue"
  | "other";

type TicketStatus =
  | "open"
  | "in_progress"
  | "resolved"
  | "closed";

type SupportTicket = {
  id: string;
  userName: string;
  userEmail: string;
  problemType: ProblemType;
  message: string;
  status: TicketStatus;
  createdAt: string;
  updatedAt: string;
  attachmentUrl?: string | null;
  assignedTo?: string | null;
  resolvedAt?: string | null;
};

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

const SUPPORT_EMAIL = "support@ecochain.gov.ph";

const categories: Record<ProblemType, string> = {
  "wrong-points": "Wrong Points",
  "app-bug": "App Bug",
  "account-issue": "Account Issue",
  other: "Other",
};

const statuses: Record<TicketStatus, string> = {
  open: "Open",
  in_progress: "In Progress",
  resolved: "Resolved",
  closed: "Closed",
};

const statusStyles: Record<TicketStatus, string> = {
  open: "bg-warning/10 text-warning",
  in_progress: "bg-info/10 text-info",
  resolved: "bg-success/10 text-success",
  closed: "bg-muted text-muted-foreground",
};

function formatDate(date: string) {
  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return "Unknown date";
  }

  return parsed.toLocaleString("en-PH", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

async function parseApiResponse(response: Response) {
  const contentType =
    response.headers.get("content-type") || "";

  if (!contentType.includes("application/json")) {
    throw new Error(
      `Server returned a non-JSON response (${response.status}). Check the support API route.`
    );
  }

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.error ||
        result.message ||
        `Request failed (${response.status})`
    );
  }

  return result;
}

async function fetchSupportTickets(): Promise<SupportTicket[]> {
  const response = await fetch(
    `${API_URL}/api/v1/admin/support/tickets`,
    {
      credentials: "include",
      headers: { Accept: "application/json" },
    }
  );

  const result = await parseApiResponse(response);

  if (!Array.isArray(result.data)) {
    throw new Error("Invalid support tickets API response.");
  }

  return result.data;
}

async function updateTicketStatus(
  id: string,
  status: TicketStatus
): Promise<SupportTicket> {
  const response = await fetch(
    `${API_URL}/api/v1/admin/support/tickets/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ status }),
    }
  );

  const result = await parseApiResponse(response);

  if (!result.data) {
    throw new Error("Invalid ticket update response.");
  }

  return result.data;
}

export function SupportCenterPage() {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [reply, setReply] = useState("");
  const [saving, setSaving] = useState(false);
  const [pendingStatus, setPendingStatus] = useState<TicketStatus | null>(null);

  const loadTickets = useCallback(async (initial = false) => {
    if (initial) setLoading(true);
    else setRefreshing(true);

    setError(null);

    try {
      const data = await fetchSupportTickets();
      setTickets(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load support tickets."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadTickets(true);
  }, [loadTickets]);

  const selectedTicket = useMemo(
    () => tickets.find((t) => t.id === selectedId) ?? null,
    [tickets, selectedId]
  );

  const stats = useMemo(
    () => ({
      total: tickets.length,
      open: tickets.filter((t) => t.status === "open").length,
      inProgress: tickets.filter(
        (t) => t.status === "in_progress"
      ).length,
      resolved: tickets.filter(
        (t) => t.status === "resolved"
      ).length,
    }),
    [tickets]
  );

  const filteredTickets = useMemo(() => {
    const q = search.trim().toLowerCase();

    return tickets
      .filter((ticket) => {
        const matchesSearch =
          !q ||
          [
            ticket.id,
            ticket.userName,
            ticket.userEmail,
            ticket.message,
            categories[ticket.problemType] || "",
          ].some((value) => value.toLowerCase().includes(q));

        const matchesStatus =
          statusFilter === "all" ||
          ticket.status === statusFilter;

        const matchesCategory =
          categoryFilter === "all" ||
          ticket.problemType === categoryFilter;

        return (
          matchesSearch && matchesStatus && matchesCategory
        );
      })
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime()
      );
  }, [tickets, search, statusFilter, categoryFilter]);

  async function handleStatusChange(
    ticket: SupportTicket,
    status: TicketStatus
  ) {
    if (ticket.status === status) return;

    setSaving(true);
    setError(null);

    try {
      const updated = await updateTicketStatus(
        ticket.id,
        status
      );

      setTickets((prev) =>
        prev.map((t) => (t.id === ticket.id ? updated : t))
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to update ticket."
      );
    } finally {
      setSaving(false);
    }
  }

  function handleEmailReply(ticket: SupportTicket) {
    if (!reply.trim()) return;

    const subject = `Re: EcoLekta Support - ${categories[ticket.problemType]} [${ticket.id}]`;

    const body = [
      `Hello ${ticket.userName},`,
      "",
      reply.trim(),
      "",
      "Best regards,",
      "EcoLekta Support Team",
      SUPPORT_EMAIL,
      "",
      `Reference: ${ticket.id}`,
    ].join("\n");

    const mailto = `mailto:${encodeURIComponent(
      ticket.userEmail
    )}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`;

    // Opens the administrator's configured email app.
    // It does not automatically send or log the email.
    window.location.href = mailto;
  }

  return (
    <PageShell
      title="Support Center"
      description="Manage EcoLekta user inquiries and concerns."
      actions={
        <button
          onClick={() => void loadTickets()}
          disabled={loading || refreshing}
          className="flex items-center gap-2 rounded-lg border px-4 py-2 text-sm hover:bg-accent disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={refreshing ? "animate-spin" : ""}
          />
          Refresh
        </button>
      }
    >
      {/* STATISTICS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Total Requests",
            value: stats.total,
            icon: Headset,
          },
          {
            label: "Open Tickets",
            value: stats.open,
            icon: AlertCircle,
          },
          {
            label: "In Progress",
            value: stats.inProgress,
            icon: Clock3,
          },
          {
            label: "Resolved",
            value: stats.resolved,
            icon: CheckCircle2,
          },
        ].map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className="rounded-xl border bg-card p-5"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">
                {label}
              </span>
              <Icon size={19} className="text-muted-foreground" />
            </div>

            <p className="mt-3 text-3xl font-semibold">
              {value}
            </p>
          </div>
        ))}
      </div>

      {/* INBOX */}
      <section className="overflow-hidden rounded-xl border bg-card">
        <div className="border-b p-5">
          <div className="flex items-center gap-2">
            <MessageSquare
              size={20}
              className="text-muted-foreground"
            />
            <h2 className="font-semibold">
              Support Inbox
            </h2>
          </div>

          <p className="mt-1 text-sm text-muted-foreground">
            View submitted concerns and manage their status.
          </p>

          <div className="mt-5 flex flex-wrap gap-3">
            <div className="relative min-w-[220px] flex-1">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              />

              <input
                type="search"
                aria-label="Search tickets"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search user, email, ticket..."
                className="h-10 w-full rounded-lg border border-field bg-background pl-9 pr-3 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>

            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value)
              }
              className="h-10 rounded-lg border border-field bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="all">All Statuses</option>
              {Object.entries(statuses).map(
                ([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                )
              )}
            </select>

            <select
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(e) =>
                setCategoryFilter(e.target.value)
              }
              className="h-10 rounded-lg border border-field bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="all">All Categories</option>
              {Object.entries(categories).map(
                ([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                )
              )}
            </select>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="m-4 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
          >
            {error}
          </div>
        )}

        {loading ? (
          <div className="p-4">
            <TableSkeleton
              label="Loading support requests"
              columns={["Ticket ID", "User", "Category", "Concern", "Status", "Submitted", "Action"]}
            />
          </div>
        ) : filteredTickets.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-20 text-muted-foreground">
            <Mail size={36} />
            <p className="text-sm">
              No support requests found.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-muted/40 text-muted-foreground">
                <tr>
                  <th className="p-4">Ticket ID</th>
                  <th className="p-4">User</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Concern</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Submitted</th>
                  <th className="p-4">Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredTickets.map((ticket) => (
                  <tr
                    key={ticket.id}
                    className="border-b last:border-0 hover:bg-muted/20"
                  >
                    <td className="p-4 font-mono text-xs">
                      {ticket.id.slice(0, 12)}
                    </td>

                    <td className="p-4">
                      <div className="font-medium">
                        {ticket.userName}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {ticket.userEmail}
                      </div>
                    </td>

                    <td className="p-4">
                      {categories[ticket.problemType] ??
                        ticket.problemType}
                    </td>

                    <td className="max-w-[240px] truncate p-4 text-muted-foreground">
                      {ticket.message}
                    </td>

                    <td className="p-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          statusStyles[ticket.status] ??
                          "bg-muted"
                        }`}
                      >
                        {statuses[ticket.status] ??
                          ticket.status}
                      </span>
                    </td>

                    <td className="whitespace-nowrap p-4 text-muted-foreground">
                      {formatDate(ticket.createdAt)}
                    </td>

                    <td className="p-4">
                      <button
                        onClick={() => {
                          setSelectedId(ticket.id);
                          setReply("");
                        }}
                        className="rounded-lg border px-3 py-1.5 text-xs font-medium hover:bg-accent"
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="border-t px-5 py-3 text-xs text-muted-foreground">
          Showing {filteredTickets.length} of {tickets.length} tickets
        </div>
      </section>

      {/* TICKET DETAILS PANEL */}
      {selectedTicket && (
        <Drawer
          open
          swipeDirection="right"
          onOpenChange={(open) => {
            if (!open) setSelectedId(null);
          }}
        >
          <DrawerContent className="bg-background data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:36rem]">
            <div className="flex items-center justify-between border-b p-5">
              <div>
                <DrawerTitle className="text-lg font-semibold">
                  Support Ticket
                </DrawerTitle>
                <p className="font-mono text-xs text-muted-foreground">
                  {selectedTicket.id}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedId(null)}
                aria-label="Close ticket details"
                className="flex size-11 items-center justify-center rounded-lg hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 space-y-6 overflow-y-auto p-5">
              <div className="rounded-xl border bg-card p-4">
                <h3 className="font-semibold">
                  User Information
                </h3>

                <div className="mt-3 space-y-2 text-sm">
                  <p>
                    <span className="text-muted-foreground">
                      Name:
                    </span>{" "}
                    {selectedTicket.userName}
                  </p>

                  <p className="break-all">
                    <span className="text-muted-foreground">
                      Email:
                    </span>{" "}
                    {selectedTicket.userEmail}
                  </p>

                  <p>
                    <span className="text-muted-foreground">
                      Submitted:
                    </span>{" "}
                    {formatDate(selectedTicket.createdAt)}
                  </p>

                  <p>
                    <span className="text-muted-foreground">
                      Category:
                    </span>{" "}
                    {categories[selectedTicket.problemType]}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="mb-3 font-semibold">
                  User's Concern
                </h3>

                <div className="whitespace-pre-wrap break-words rounded-xl border bg-card p-4 text-sm leading-6">
                  {selectedTicket.message}
                </div>

                {selectedTicket.attachmentUrl && (
                  <a
                    href={selectedTicket.attachmentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-2 text-sm text-link hover:underline"
                  >
                    <Paperclip size={16} />
                    View Attachment
                    <ExternalLink size={14} />
                  </a>
                )}
              </div>

              <div>
                <h3 className="mb-3 font-semibold">
                  Ticket Status
                </h3>

                <select
                  value={selectedTicket.status}
                  disabled={saving}
                  onChange={(e) => {
                    const next = e.target.value as TicketStatus;

                    if (next !== selectedTicket.status) setPendingStatus(next);
                  }}
                  className="h-11 w-full rounded-lg border bg-background px-3 text-sm disabled:opacity-50"
                >
                  {Object.entries(statuses).map(
                    ([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    )
                  )}
                </select>

                <p className="mt-2 text-xs text-muted-foreground">
                  Change the status as the concern progresses.
                </p>
              </div>

              <div>
                <div className="mb-3 flex items-center gap-2">
                  <Mail size={18} className="text-muted-foreground" />
                  <h3 className="font-semibold">
                    Reply via Email
                  </h3>
                </div>

                <p className="mb-3 text-sm text-muted-foreground">
                  Compose a response to the user. Your email
                  application will open with the message prepared.
                </p>

                <textarea
                  aria-label="Reply message"
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  placeholder="Write your response to the user's concern..."
                  rows={7}
                  className="w-full resize-y rounded-xl border border-field bg-background p-4 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring"
                />

                <button
                  onClick={() => handleEmailReply(selectedTicket)}
                  disabled={!reply.trim()}
                  className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Send size={16} />
                  Open Email Draft
                </button>

                <p className="mt-3 text-xs text-muted-foreground">
                  Opening a draft does not confirm that an email
                  was sent. Update the ticket status separately.
                </p>
              </div>
            </div>

            <ConfirmActionDialog
              open={pendingStatus !== null}
              onOpenChange={(open) => {
                if (!open) setPendingStatus(null);
              }}
              title={
                selectedTicket.status === "closed" && pendingStatus === "open"
                  ? "Reopen closed ticket?"
                  : "Change ticket status?"
              }
              description={
                pendingStatus
                  ? `Change ticket ${selectedTicket.id.slice(0, 12)} from ${statuses[selectedTicket.status]} to ${statuses[pendingStatus]}?${
                      pendingStatus === "in_progress"
                        ? ""
                        : " The user will be notified."
                    }`
                  : ""
              }
              confirmLabel={`Set to ${pendingStatus ? statuses[pendingStatus] : ""}`}
              destructive={pendingStatus === "closed"}
              onConfirm={() => {
                if (pendingStatus) {
                  void handleStatusChange(selectedTicket, pendingStatus);
                }

                setPendingStatus(null);
              }}
            />
          </DrawerContent>
        </Drawer>
        )}
    </PageShell>
  );
}
