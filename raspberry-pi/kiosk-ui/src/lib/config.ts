/** Local FastAPI service running on the same Pi. Browser code never calls the backend. */
export const KIOSK_SERVICE_URL =
  (import.meta.env.VITE_KIOSK_SERVICE_URL as string | undefined) ??
  "http://localhost:8000";

export const SCAN_WINDOW_MS = 5_000;
export const SCAN_POLL_INTERVAL_MS = 200;
export const SYNC_INTERVAL_MS = 15_000;

export const SEND_OTP_ENDPOINT = `${KIOSK_SERVICE_URL}/auth/phone/send`;
export const VERIFY_OTP_ENDPOINT = `${KIOSK_SERVICE_URL}/auth/phone/verify`;
export const QR_RESERVATION_ENDPOINT = `${KIOSK_SERVICE_URL}/reservations/qr`;
export const DRAFT_ITEMS_ENDPOINT = `${KIOSK_SERVICE_URL}/draft/items`;
export const DRAFT_COMPLETE_ENDPOINT = `${KIOSK_SERVICE_URL}/draft/complete`;
