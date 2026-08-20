import { apiRequest } from "./client";

export interface Kiosk {
  id: string;
  name: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
  openTime: string;
  closeTime: string;
}

export async function fetchKiosks(): Promise<Kiosk[]> {
  return apiRequest<Kiosk[]>("/api/v1/kiosks");
}