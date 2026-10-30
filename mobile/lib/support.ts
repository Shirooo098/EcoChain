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
