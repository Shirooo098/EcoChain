import { KIOSK_SERVICE_URL } from "./config";

export interface ScanResult {
  status: "detected" | "no_detection";
  className?: string;
  confidence?: number;
}

/** Polls the local YOLO endpoint on the Pi for the current frame verdict. */
export async function pollScan(): Promise<ScanResult> {
  const response = await fetch(`${KIOSK_SERVICE_URL}/scan/current`);

  if (!response.ok) throw new Error(`Scan service error ${response.status}`);

  const body = (await response.json()) as {
    status: string;
    class_name?: string;
    confidence?: number;
  };

  if (body.status === "detected" && body.class_name) {
    return {
      status: "detected",
      className: body.class_name,
      confidence: body.confidence,
    };
  }

  return { status: "no_detection" };
}
