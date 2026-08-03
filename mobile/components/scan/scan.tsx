import React, { useState, useRef, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Image,
} from "react-native";

import { CameraView, useCameraPermissions } from "expo-camera";
import { Ionicons } from "@expo/vector-icons";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import { uploadScanImage } from "./../../lib/scan-service";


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

type Photo = {
  uri: string;
  width?: number;
  height?: number;
};

// Maps material labels returned by your backend to a color + friendly copy.
// These keys must match whatever labels your model actually returns.
const MATERIAL_META: Record<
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
  const detections = await uploadScanImage(photo.uri);

  if (!detections || detections.length === 0) {
    return { material: "unknown", confidence: 0 };
  }

  // Pick highest confidence item from detections array
  const best = detections.reduce(
    (max, item) => (item.confidence > max.confidence ? item : max),
    detections[0]
  );

  // Strip technical condition suffixes (_good / _bad)
  const normalized = best.className.replace(/_good$|_bad$/i, "").toLowerCase();

  return {
    material: (normalized in MATERIAL_META ? normalized : "unknown") as MaterialLabel,
    confidence: best.confidence,
    boundingBox: best.boundingBox,
    imageWidth: photo.width,
    imageHeight: photo.height,
  };
}

// Applies the confidence threshold regardless of which classifier ran,
// so a low-confidence guess is always shown as "not recognized" rather
// than a false-confident label.
async function classifyRecyclable(photo: Photo): Promise<ScanResult> {
  const raw = USE_MOCK_CLASSIFIER
    ? await classifyRecyclableMock(photo)
    : await classifyRecyclableLive(photo);

  if (raw.confidence < CONFIDENCE_THRESHOLD) {
    return { ...raw, material: "unknown", confidence: raw.confidence };
  }

  return raw;
}

function computeBoundingBoxStyle(
  box: { x1: number; y1: number; x2: number; y2: number },
  imgW?: number,
  imgH?: number
) {
  if (!imgW || !imgH || imgW <= 0 || imgH <= 0) {
    return {
      left: "15%",
      top: "20%",
      width: "70%",
      height: "60%",
    } as any;
  }

  const left = Math.max(0, Math.min(95, (box.x1 / imgW) * 100));
  const top = Math.max(0, Math.min(95, (box.y1 / imgH) * 100));
  const width = Math.max(5, Math.min(100 - left, ((box.x2 - box.x1) / imgW) * 100));
  const height = Math.max(5, Math.min(100 - top, ((box.y2 - box.y1) / imgH) * 100));

  return {
    left: `${left}%` as any,
    top: `${top}%` as any,
    width: `${width}%` as any,
    height: `${height}%` as any,
  };
}

type Status = "idle" | "capturing" | "classifying" | "result";

export default function Scan() {
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView | null>(null);

  const [status, setStatus] = useState<Status>("idle");
  const [capturedPhoto, setCapturedPhoto] = useState<Photo | null>(null);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [isCameraReady, setIsCameraReady] = useState(true);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [imageError, setImageError] = useState(false);

  const reset = useCallback(() => {
    setResult(null);
    setCapturedPhoto(null);
    setErrorMsg(null);
    setImageError(false);
    setCameraError(null);
    setStatus("idle");
  }, []);

  const handleCapture = useCallback(async () => {
    if (!cameraRef.current || status !== "idle") return;

    try {
      setStatus("capturing");

      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.8,
        skipProcessing: false,
      });

      if (!photo?.uri) {
        throw new Error("No photo captured");
      }

      setCapturedPhoto(photo);

      setStatus("classifying");

      const data = await classifyRecyclable(photo);

      setResult(data);
      setErrorMsg(null);

      setStatus("result");
    } catch (err: any) {
      const msg =
        err instanceof Error && err.message
          ? err.message
          : "Couldn't classify that item. Check your connection and try again.";

      setErrorMsg(msg);
      setResult(null);
      setStatus("result");
    }
  }, [status]);

  if (!permission) {
    return <View />;
  }

  if (!permission.granted) {
    return (
      <View style={styles.permission}>
        <Text style={styles.permissionText}>Camera permission is required</Text>

        <TouchableOpacity
          style={styles.simulateButton}
          onPress={requestPermission}
        >
          <Text style={styles.buttonText}>Allow Camera</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const meta = result ? MATERIAL_META[result.material] : MATERIAL_META.unknown;
  const isBusy = status === "capturing" || status === "classifying";
  const showingResult = status === "result";
  const hasError = !!errorMsg;

  return (
    <View style={styles.container}>
      {/* Everything outside the scan box is solid black — no camera renders here */}
      <View style={styles.overlay}>


        {/* Scanner box — the camera / captured photo only render inside here */}
        <View style={styles.scanBox}>
          {!showingResult ? (
            <CameraView
              ref={cameraRef}
              style={StyleSheet.absoluteFill}
              facing="back"
              onCameraReady={() => console.log("Camera Ready")}
            />
          ) : (
            <Image
              source={{ uri: capturedPhoto?.uri }}
              style={StyleSheet.absoluteFill}
              resizeMode="cover"
            />
          )}
        </View>

        {showingResult ? (
          hasError ? (
            <Text style={styles.description}>{errorMsg}</Text>
          ) : (
            <View style={{ alignItems: "center" }}>
              <Text style={[styles.resultTitle, { color: meta.color }]}>
                {meta.label}
              </Text>
              <Text style={styles.description}>
                {result ? `${Math.round(result.confidence * 100)}% confidence` : ""}
                {meta.points > 0 ? `  •  +${meta.points} pts` : ""}
              </Text>
              {meta.tip ? <Text style={styles.tipText}>{meta.tip}</Text> : null}
            </View>
          )
        ) : (
          <Text style={styles.description}>
            {status === "capturing"
              ? "Capturing…"
              : status === "classifying"
                ? "Identifying material…"
                : "Center the recyclable item and tap to scan"}
          </Text>
        )}

        {/* Capture / retake button */}
        <TouchableOpacity
          style={styles.simulateButton}
          onPress={showingResult ? reset : handleCapture}
          disabled={isBusy}
        >
          <Ionicons
            name={showingResult ? "camera" : "scan"}
            size={18}
            color="#fff"
          />
          <Text style={styles.buttonText}>
            {showingResult ? "Scan Another Item" : "Scan Item"}
          </Text>
        </TouchableOpacity>

        <Text style={styles.footer}>
          Scan PET and HDPE bottles, aluminum and tin cans,
          {"\n"}plastic and paper cups, and cardboard to earn
          {"\n"}EcoChain points for recycling responsibly.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },

  overlay: {
    flex: 1,

    alignItems: "center",
    justifyContent: "center",
  },


  scanBox: {
    width: scale(320),
    height: scale(380),

    backgroundColor: "#1a1f1f",

    alignItems: "center",
    justifyContent: "center",

    marginBottom: verticalScale(25),

    overflow: "hidden",
    borderRadius: 12,
  },

  scanBoxIconLayer: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
  },

cornerTopLeft: {
  position: "absolute",
  top: 0,
  left: 0,
  width: 25,
  height: 25,
  borderTopWidth: 3,
  borderLeftWidth: 3,
  borderColor: "#6FE6A2",
  borderTopLeftRadius: 12,
},

  cornerTopRight: {
    position: "absolute",
    top: 0,
    right: 0,
    width: 25,
    height: 25,
    borderTopWidth: 3,
    borderRightWidth: 3,
    borderColor: "#6FE6A2",
  borderTopRightRadius: 12,
  },

  cornerBottomLeft: {
    position: "absolute",
    bottom: 0,
    left: 0,
    width: 25,
    height: 25,
    borderBottomWidth: 3,
    borderLeftWidth: 3,
    borderColor: "#6FE6A2",
      borderBottomLeftRadius: 12,
  },

  cornerBottomRight: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 25,
    height: 25,
    borderBottomWidth: 3,
    borderRightWidth: 3,
    borderColor: "#6FE6A2",
      borderBottomRightRadius: 12,
  },

  resultTitle: {
    fontSize: moderateScale(18),
    fontFamily: "Inter_600SemiBold",
    marginBottom: verticalScale(4),
  },

  description: {
    color: "#ccc",
    fontSize: moderateScale(13),
    marginBottom: verticalScale(12),
    textAlign: "center",
    paddingHorizontal: scale(20),
  },

  tipText: {
    color: "#aaa",
    fontSize: moderateScale(12),
    marginBottom: verticalScale(20),
    textAlign: "center",
    paddingHorizontal: scale(24),
    lineHeight: moderateScale(18),
  },

  simulateButton: {
    width: scale(220),
    height: verticalScale(40),

    borderRadius: 25,

    backgroundColor: "#74B2DA",

    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",

    gap: 8,
marginTop: verticalScale(12),
    marginBottom: verticalScale(12),
  },

  buttonText: {
    color: "#fff",
    fontFamily: "Inter_600SemiBold",
  },

  footer: {
    marginTop: verticalScale(20),

    color: "#777",

    fontSize: moderateScale(10),

    textAlign: "center",

    lineHeight: 15,
  },

  permission: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  permissionText: {
    marginBottom: 20,
  },

  boundingBox: {
    position: "absolute",
    borderWidth: 2,
    borderRadius: 6,
    backgroundColor: "rgba(255, 255, 255, 0.15)",
  },

  boundingBoxTag: {
    position: "absolute",
    top: 0,
    left: 0,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderBottomRightRadius: 6,
  },

  boundingBoxText: {
    color: "#000",
    fontSize: moderateScale(10),
    fontWeight: "bold",
  },

  cameraReleasing: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
  },
});