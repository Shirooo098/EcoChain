import * as FileSystem from "expo-file-system/legacy";

import { API_BASE, ApiError, apiRequest } from "./client";
import { getStoredToken } from "./token-store";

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
  attachment?: { uri: string; mimeType: string };
}): Promise<SupportTicket> {
  const { attachment, ...fields } = input;

  if (!attachment) {
    const result = await apiRequest<{ data: SupportTicket }>("/api/v1/user/support", {
      method: "POST",
      body: JSON.stringify(fields),
    });

    return result.data;
  }

  const token = await getStoredToken();

  const response = await FileSystem.uploadAsync(`${API_BASE}/api/v1/user/support`, attachment.uri, {
    httpMethod: "POST",
    uploadType: FileSystem.FileSystemUploadType.MULTIPART,
    fieldName: "file", // must match upload.single("file") on the backend
    mimeType: attachment.mimeType,
    parameters: fields,
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });

  let body: { data?: SupportTicket; error?: string } = {};

  try {
    body = JSON.parse(response.body);
  } catch {
    throw new ApiError(`Unexpected server response (${response.status})`, response.status);
  }

  if (response.status < 200 || response.status >= 300 || !body.data) {
    throw new ApiError(body.error || `Request failed (${response.status})`, response.status);
  }

  return body.data;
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
