import { apiRequest } from "./client";

export type Visibility = "public" | "community" | "private";

export interface PrivacySettings {
  visibility: Visibility;
}

export async function fetchPrivacySettings(): Promise<PrivacySettings> {
  return apiRequest<PrivacySettings>("/api/v1/privacy-settings");
}

export async function updatePrivacySettings(
  settings: PrivacySettings,
): Promise<{ success: boolean }> {
  return apiRequest<{ success: boolean }>("/api/v1/privacy-settings", {
    method: "PATCH",
    body: JSON.stringify(settings),
    headers: { "Content-Type": "application/json" },
  });
}