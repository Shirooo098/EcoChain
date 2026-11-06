export interface Kiosk {
  id: string;
  name: string;
  address: string;
  openTime: string; // 24h "HH:mm"
  closeTime: string;
}

export type KioskInput = Omit<Kiosk, "id">;
