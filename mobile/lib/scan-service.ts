import { getStoredToken } from "./auth-client";

const baseURL = process.env.EXPO_PUBLIC_API_URL || "http://localhost:5000";

/**
 * Uploads a captured camera still frame to the core backend scanning gateway
 * over an authenticated connection using the User's active session token.
 * 
 * @param imageUri Local file URI of the captured static photograph snapshot
 * @returns Raw parsed JSON response from the scanning gateway
 */
export async function uploadScanImage(imageUri: string): Promise<any> {
  const token = await getStoredToken();
  if (!token) {
    throw new Error("Authentication required: No active user session token found.");
  }

  const formData = new FormData();
  formData.append("file", {
    uri: imageUri,
    name: "scan_snapshot.jpg",
    type: "image/jpeg",
  } as any);

  const response = await fetch(`${baseURL}/api/v1/user/scan`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    let displayMessage = `Server responded with status code ${response.status} (${response.statusText || "Error"})`;
    try {
      const errJson = JSON.parse(errText);
      if (errJson.message || errJson.error || errJson.details) {
        displayMessage = `${errJson.error ? errJson.error + ": " : ""}${errJson.details || errJson.message}`;
      }
    } catch {
      if (errText) displayMessage = errText;
    }
    throw new Error(`Scanning Gateway Error (${response.status}): ${displayMessage}`);
  }

  return response.json();
}

// ─────────────────────────────────────────────────────────────────
// BACKEND SWITCH
// Flip this to `false` once your real classification endpoint is
// live and tested. No other code needs to change.
// ─────────────────────────────────────────────────────────────────
const USE_MOCK_CLASSIFIER = false;

// Below this confidence, we treat the result as "not recognized" rather
// than trusting a low-confidence guess. Tune this once you have a real
// model and can see how its confidence scores behave on real photos.
const CONFIDENCE_THRESHOLD = 0.6;

export type MaterialLabel =
  | "pet_bottle"
  | "hdpe_bottle"
  | "hdpe"
  | "tin_can"
  | "aluminum_can"
  | "plastic_can"
  | "paper_cup"
  | "plastic_cup"
  | "cardboard"
  | "unknown";

export type ScanResult = {
  material: MaterialLabel;
  confidence: number; // 0–1
  boundingBox?: { x1: number; y1: number; x2: number; y2: number };
  imageWidth?: number;
  imageHeight?: number;
};

export type Photo = {
  uri: string;
  width?: number;
  height?: number;
};

export type Status = "idle" | "capturing" | "classifying" | "result";

// Maps material labels returned by your backend to a color + friendly copy.
// These keys must match whatever labels your model actually returns.
export const MATERIAL_META: Record<
  MaterialLabel,
  { label: string; color: string; points: number; tip: string }
> = {
  pet_bottle: {
    label: "PET Bottle",
    color: "#74B2DA",
    points: 10,
    tip: "Rinse out any residual liquids and compress before placing in plastics bin.",
  },
  hdpe_bottle: {
    label: "HDPE Bottle",
    color: "#4FA6D9",
    points: 10,
    tip: "Rinse container and replace cap securely before recycling.",
  },
  hdpe: {
    label: "HDPE Container",
    color: "#4FA6D9",
    points: 10,
    tip: "Rinse container and replace cap securely before recycling.",
  },
  tin_can: {
    label: "Tin Can",
    color: "#B8FF3D",
    points: 15,
    tip: "Rinse thoroughly to remove food remains before sorting with scrap metals.",
  },
  aluminum_can: {
    label: "Aluminum Can",
    color: "#B8FF3D",
    points: 15,
    tip: "Empty contents completely. Crushed cans are fully recyclable!",
  },
  plastic_can: {
    label: "Plastic Can",
    color: "#9BDB4D",
    points: 10,
    tip: "Rinse container thoroughly before sorting with recyclable plastics.",
  },
  paper_cup: {
    label: "Paper Cup",
    color: "#E0C56B",
    points: 5,
    tip: "Remove plastic lid if applicable and ensure cup is completely empty and dry.",
  },
  plastic_cup: {
    label: "Plastic Cup",
    color: "#8FD1C9",
    points: 8,
    tip: "Rinse clear plastic cups and sort into dedicated plastics receptacle.",
  },
  cardboard: {
    label: "Cardboard",
    color: "#D9A857",
    points: 5,
    tip: "Flatten boxes completely and remove packaging tape.",
  },
  unknown: {
    label: "Not recognized",
    color: "#FF6B6B",
    points: 0,
    tip: "We did not identify recyclable materials. Please reposition the item cleanly in good light.",
  },
};

// TEMPORARY MOCK — fakes a classifier so the scan flow is fully
// testable before a real backend exists. It randomly returns one of
// your real categories, and occasionally simulates a "nothing
// recognized" result so that path gets tested too.
async function classifyRecyclableMock(photo: Photo): Promise<ScanResult> {
  // Simulate network/inference latency
  await new Promise((resolve) => setTimeout(resolve, 1200));

  const materials: MaterialLabel[] = [
    "pet_bottle",
    "hdpe_bottle",
    "hdpe",
    "tin_can",
    "aluminum_can",
    "plastic_can",
    "paper_cup",
    "plastic_cup",
    "cardboard",
  ];

  // ~15% of the time, simulate a low-confidence / no-match scan
  if (Math.random() < 0.15) {
    return { material: "unknown", confidence: 0.2 + Math.random() * 0.3 };
  }

  const material = materials[Math.floor(Math.random() * materials.length)];
  const confidence = 0.65 + Math.random() * 0.34; // 0.65–0.99

  return {
    material,
    confidence,
    boundingBox: { x1: 100, y1: 150, x2: 600, y2: 800 },
    imageWidth: photo.width || 1080,
    imageHeight: photo.height || 1440,
  };
}

// REAL implementation — wired up to the authenticated ML service scanning gateway.
async function classifyRecyclableLive(photo: Photo): Promise<ScanResult> {
  const data = await uploadScanImage(photo.uri);

  let detections: any[] = [];
  if (Array.isArray(data?.detections)) {
    detections = data.detections;
  } else if (Array.isArray(data)) {
    detections = data;
  } else if (data?.bounding_box && (data?.class_name || data?.className)) {
    detections = [data];
  }

  if (detections.length === 0) {
    return { material: "unknown", confidence: 0 };
  }

  // Pick highest confidence item from detections array
  const best = detections.reduce(
    (max, item) => ((item.confidence || 0) > (max.confidence || 0) ? item : max),
    detections[0]
  );

  const rawClass = best.class_name || best.className || "unknown";
  const confidence = typeof best.confidence === "number" ? best.confidence : 0;
  const box = best.bounding_box || best.boundingBox;

  // Strip technical condition suffixes (_good / _bad)
  const normalized = rawClass.replace(/_good$|_bad$/i, "").toLowerCase();

  return {
    material: (normalized in MATERIAL_META ? normalized : "unknown") as MaterialLabel,
    confidence,
    boundingBox: box ? {
      x1: Number(box.x1) || 0,
      y1: Number(box.y1) || 0,
      x2: Number(box.x2) || 0,
      y2: Number(box.y2) || 0,
    } : undefined,
    imageWidth: photo.width,
    imageHeight: photo.height,
  };
}

// Applies the confidence threshold regardless of which classifier ran,
// so a low-confidence guess is always shown as "not recognized" rather
// than a false-confident label.
export async function classifyRecyclable(photo: Photo): Promise<ScanResult> {
  const raw = USE_MOCK_CLASSIFIER
    ? await classifyRecyclableMock(photo)
    : await classifyRecyclableLive(photo);

  if (raw.confidence < CONFIDENCE_THRESHOLD) {
    return { ...raw, material: "unknown", confidence: raw.confidence };
  }

  return raw;
}
