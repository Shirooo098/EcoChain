// Type shape representing UI transformation contract (derived from design prototype)
export interface ConsumerMaterialGuidance {
  label: string;
  tip: string;
}

export interface BoundingBox {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface ParsedDetectionItem {
  className: string;
  confidence: number;
  boundingBox: BoundingBox;
  consumerGuidance: ConsumerMaterialGuidance;
}

// Consumer display mapping encoding our unified condition-masking decision
export const CONSUMER_MATERIAL_LABELS: Record<string, ConsumerMaterialGuidance> = {
  pet_bottle: { label: "PET Bottle", tip: "Rinse out any residual liquids and compress before placing in plastics bin." },
  aluminum_can: { label: "Aluminum Can", tip: "Empty contents completely. Crushed cans are fully recyclable!" },
  hdpe: { label: "HDPE Container", tip: "Rinse container and replace cap securely before recycling." },
  paper_cup: { label: "Paper Cup", tip: "Remove plastic lid if applicable and ensure cup is completely empty and dry." },
  plastic_cup: { label: "Plastic Cup", tip: "Rinse clear plastic cups and sort into dedicated plastics receptacle." },
  tin_can: { label: "Tin Can", tip: "Rinse thoroughly to remove food remains before sorting with scrap metals." }
};

/**
 * Strips technical model condition suffixes (_good and _bad) and translates
 * raw classification strings into user-friendly titles and preparatory recycling instructions.
 */
export function mapConsumerMaterial(rawClassName: string): ConsumerMaterialGuidance {
  if (!rawClassName) {
    return {
      label: "Unknown Material",
      tip: "Check municipal guidelines for clean disposal and recycling procedures.",
    };
  }

  // Complete filtering out of _good vs _bad condition suffixes
  const normalizedKey = rawClassName.replace(/_good$|_bad$/i, "").toLowerCase();

  if (CONSUMER_MATERIAL_LABELS[normalizedKey]) {
    return CONSUMER_MATERIAL_LABELS[normalizedKey];
  }

  // Graceful fallback formatting for unmapped categories
  const formattedLabel = normalizedKey
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

  return {
    label: formattedLabel,
    tip: "Check municipal guidelines for clean disposal and recycling procedures.",
  };
}

/**
 * Parses raw backend proxy structured JSON detection output into typed UI elements.
 */
export function parseDetectionResults(data: any): ParsedDetectionItem[] {
  if (!data) return [];

  let detections: any[] = [];

  if (Array.isArray(data.detections)) {
    detections = data.detections;
  } else if (Array.isArray(data)) {
    detections = data;
  } else if (data.bounding_box && (data.class_name || data.className)) {
    detections = [data];
  }

  return detections.map((item) => {
    const rawClass = item.class_name || item.className || "unknown";
    const conf = typeof item.confidence === "number" ? item.confidence : 0;
    const box = item.bounding_box || item.boundingBox || { x1: 0, y1: 0, x2: 0, y2: 0 };

    return {
      className: rawClass,
      confidence: conf,
      boundingBox: {
        x1: Number(box.x1) || 0,
        y1: Number(box.y1) || 0,
        x2: Number(box.x2) || 0,
        y2: Number(box.y2) || 0,
      },
      consumerGuidance: mapConsumerMaterial(rawClass),
    };
  });
}
