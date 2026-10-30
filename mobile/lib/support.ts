import { apiRequest } from "./client";

export type ProblemType = "wrong-points" | "app-bug" | "account-issue" | "other";
export type TicketStatus = "open" | "in_progress" | "resolved" | "closed";

export interface SupportTicket {
  id: string;
  problemType: ProblemType;
  message: string;
  status: TicketStatus;
  attachmentUrl: string | null;
  createdAt: string;
  updatedAt: string;
  resolvedAt: string | null;
}

export async function submitSupportTicket(input: {
  problemType: ProblemType;
  message: string;
}): Promise<SupportTicket> {
  const result = await apiRequest<{ data: SupportTicket }>("/api/v1/user/support", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return result.data;
}

export const PROBLEM_TYPE_LABELS: Record<ProblemType, string> = {
  "wrong-points": "Wrong points",
  "app-bug": "App bug",
  "account-issue": "Account issue",
  other: "Other",
};

export const TICKET_STATUS_LABELS: Record<TicketStatus, string> = {
  open: "Open",
  in_progress: "In progress",
  resolved: "Resolved",
  closed: "Closed",
};

export async function fetchMySupportTickets(): Promise<SupportTicket[]> {
  const result = await apiRequest<{ data: SupportTicket[] }>("/api/v1/user/support/mine");
  return result.data;
}

export async function fetchMySupportTicket(id: string): Promise<SupportTicket> {
  const result = await apiRequest<{ data: SupportTicket }>(
    `/api/v1/user/support/mine/${encodeURIComponent(id)}`,
  );
  return result.data;
}
