import { apiRequest } from "./client";

export interface SecurityActivityItem {
  key: string;
  label: string;
  timestamp: string;
}

export async function fetchSecurityActivity(): Promise<{
  activity: SecurityActivityItem[];
}> {
  return apiRequest<{ activity: SecurityActivityItem[] }>(
    "/api/v1/security/activity",
  );
}