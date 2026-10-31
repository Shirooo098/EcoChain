export type ProblemType =
  | "wrong-points"
  | "app-bug"
  | "account-issue"
  | "other";

export type TicketStatus =
  | "open"
  | "in_progress"
  | "resolved"
  | "closed";

export type SupportTicket = {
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

export type TicketStatusCounts = Record<TicketStatus, number>;

export interface TicketListParams {
  limit: number;
  offset: number;
  search: string;
  status: TicketStatus | "all";
  problemType: ProblemType | "all";
}

export async function fetchSupportTickets({ limit, offset, search, status, problemType }: TicketListParams): Promise<{
  rows: SupportTicket[];
  total: number;
  counts: TicketStatusCounts;
}> {
  const query = new URLSearchParams({ limit: String(limit), offset: String(offset) });

  if (search) query.set("search", search);

  if (status !== "all") query.set("status", status);

  if (problemType !== "all") query.set("problemType", problemType);

  const response = await fetch(
    `${API_URL}/api/v1/admin/support/tickets?${query}`,
    {
      credentials: "include",
      headers: { Accept: "application/json" },
    }
  );

  const result = await parseApiResponse(response);

  if (!Array.isArray(result.data) || typeof result.total !== "number" || !result.counts) {
    throw new Error("Invalid support tickets API response.");
  }

  return { rows: result.data, total: result.total, counts: result.counts };
}

export async function updateTicketStatus(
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
