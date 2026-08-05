import React, { useState, useRef, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
  Image,
} from "react-native";

import { CameraView, useCameraPermissions } from "expo-camera";
import { Ionicons } from "@expo/vector-icons";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";

const { width } = Dimensions.get("window");
const SCAN_SIZE = Math.min(width * 0.72, 280);

// ─────────────────────────────────────────────────────────────────
// BACKEND SWITCH
// Flip this to `false` once your real classification endpoint is
// live and tested. No other code needs to change.
// ─────────────────────────────────────────────────────────────────
const USE_MOCK_CLASSIFIER = true;
const CLASSIFY_ENDPOINT = "https://your-api.example.com/api/scan/classify";

// Below this confidence, we treat the result as "not recognized" rather
// than trusting a low-confidence guess. Tune this once you have a real
// model and can see how its confidence scores behave on real photos.
const CONFIDENCE_THRESHOLD = 0.6;

export type MaterialLabel =
  | "pet_bottle"
  | "hdpe_bottle"
  | "tin_can"
  | "plastic_can"
  | "paper_cup"
  | "plastic_cup"
  | "cardboard"
  | "unknown";

export type ScanResult = {
  material: MaterialLabel;
  confidence: number; // 0–1
};

type Photo = {
  uri: string;
};

// Maps material labels returned by your backend to a color + friendly copy.
// These keys must match whatever labels your model actually returns.
// Point values below are placeholders — adjust to whatever your
// EcoChain reward scheme should be.
const MATERIAL_META: Record<
  MaterialLabel,
  { label: string; color: string; points: number }
> = {
  pet_bottle: { label: "PET Bottle", color: "#74B2DA", points: 10 },
  hdpe_bottle: { label: "HDPE Bottle", color: "#4FA6D9", points: 10 },
  tin_can: { label: "Tin Can", color: "#B8FF3D", points: 15 },
  plastic_can: { label: "Plastic Can", color: "#9BDB4D", points: 10 },
  paper_cup: { label: "Paper Cup", color: "#E0C56B", points: 5 },
  plastic_cup: { label: "Plastic Cup", color: "#8FD1C9", points: 8 },
  cardboard: { label: "Cardboard", color: "#D9A857", points: 5 },
  unknown: { label: "Not recognized", color: "#FF6B6B", points: 0 },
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
    "tin_can",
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

  return { material, confidence };
}

// REAL implementation — wire this up to your model API.
// Expected response shape: { material: "plastic" | "aluminum" | "glass" | "paper" | "unknown", confidence: 0-1 }
async function classifyRecyclableLive(photo: Photo): Promise<ScanResult> {
  const formData = new FormData();
  formData.append("image", {
    uri: photo.uri,
    name: "scan.jpg",
    type: "image/jpeg",
  } as any);

  const response = await fetch(CLASSIFY_ENDPOINT, {
    method: "POST",
    // NOTE: don't set Content-Type manually for FormData — fetch needs
    // to generate the multipart boundary itself, or the upload breaks.
    body: formData,
  });

  if (!response.ok) {
    throw new Error(`Server responded with ${response.status}`);
  }

  const data = await response.json();

  // Defensive fallback in case the backend ever returns an unexpected label
  if (!data || !(data.material in MATERIAL_META)) {
    return { material: "unknown", confidence: data?.confidence ?? 0 };
  }

  return data as ScanResult;
}

// Applies the confidence threshold regardless of which classifier ran,
// so a low-confidence guess is always shown as "not recognized" rather
// than a false-confident label.
async function classifyRecyclable(photo: Photo): Promise<ScanResult> {
  const raw = USE_MOCK_CLASSIFIER
    ? await classifyRecyclableMock(photo)
    : await classifyRecyclableLive(photo);

  if (raw.confidence < CONFIDENCE_THRESHOLD) {
    return { material: "unknown", confidence: raw.confidence };
  }

  return raw;
}

type Status = "idle" | "capturing" | "classifying" | "result";

export default function Scan() {
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView | null>(null);

  const [status, setStatus] = useState<Status>("idle");
  const [capturedPhoto, setCapturedPhoto] = useState<Photo | null>(null);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const reset = useCallback(() => {
    setStatus("idle");
    setCapturedPhoto(null);
    setResult(null);
    setErrorMsg(null);
  }, []);

  const handleCapture = useCallback(async () => {
    if (!cameraRef.current || status !== "idle") return;

    try {
      setStatus("capturing");
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.6,
        skipProcessing: true,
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
    } catch (err) {
      setErrorMsg(
        "Couldn't classify that item. Check your connection and try again.",
      );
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
        <View
          style={[
            styles.scanBox,
            showingResult &&
              !hasError && { borderColor: meta.color, borderWidth: 2 },
          ]}
        >
          {showingResult && capturedPhoto ? (
            <Image
              source={{ uri: capturedPhoto.uri }}
              style={StyleSheet.absoluteFill}
              resizeMode="cover"
            />
          ) : (
            <CameraView
              ref={cameraRef}
              style={StyleSheet.absoluteFill}
              facing="back"
            />
          )}

          {!showingResult && (
            <>
              <View style={styles.cornerTopLeft} />
              <View style={styles.cornerTopRight} />
              <View style={styles.cornerBottomLeft} />
              <View style={styles.cornerBottomRight} />
            </>
          )}

          {/* Icon / spinner layer sits on top of the camera feed */}
          <View style={styles.scanBoxIconLayer}>
            {isBusy ? (
              <ActivityIndicator size="large" color="#B8FF3D" />
            ) : showingResult ? (
              <Ionicons
                name={
                  hasError ? "close-circle-outline" : "checkmark-circle-outline"
                }
                size={48}
                color={hasError ? "#FF6B6B" : meta.color}
              />
            ) : null}
          </View>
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
                {result
                  ? `${Math.round(result.confidence * 100)}% confidence`
                  : ""}
                {meta.points > 0 ? `  •  +${meta.points} pts` : ""}
              </Text>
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
    width: scale(220),
    height: scale(220),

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
    marginBottom: verticalScale(20),
    textAlign: "center",
    paddingHorizontal: scale(20),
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
});
