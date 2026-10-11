
import type { RedemptionRecord } from "@/components/inventory/redemptions-data-table";

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

export async function fetchAdminRedemptions(): Promise<
  RedemptionRecord[]
> {
  const url = `${API_BASE_URL}/api/v1/admin/redemptions`;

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

  if (!Array.isArray(result.data)) {
    throw new Error("Invalid API response: expected { data: [...] }.");
  }

  return result.data as RedemptionRecord[];
}
