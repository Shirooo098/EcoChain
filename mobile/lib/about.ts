import { apiRequest } from "./client";

export interface AboutStats {
  residents: number;
  kiosks: number;
}

export async function fetchAboutStats(): Promise<AboutStats> {
  return apiRequest<AboutStats>("/api/v1/about/stats");
}