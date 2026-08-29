import { apiRequest } from "./client";
import { fetchWithOfflineFallback, OfflineResult } from "./offline-cache";

export interface Kiosk {
  id: string;
  name: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
  openTime: string;
  closeTime: string;
}

export function fetchKiosks(): Promise<OfflineResult<Kiosk[]>> {
  return fetchWithOfflineFallback("kiosk-locations", () =>
    apiRequest<Kiosk[]>("/api/v1/kiosks"),
  );
}
