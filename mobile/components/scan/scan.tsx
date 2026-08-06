import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Image,
} from "react-native";

import { CameraView } from "expo-camera";
import { Ionicons } from "@expo/vector-icons";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import { useScan } from "../../hooks/useScan";

export type { MaterialLabel, ScanResult } from "../../lib/scan-service";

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

export default function Scan() {
  const { camera, scanState, actions } = useScan();
  const { permission, requestPermission, ref: cameraRef } = camera;
  const { status, photo: capturedPhoto, result, error: errorMsg } = scanState;
  const { capture: handleCapture, reset } = actions;

  const isBusy = status === "capturing" || status === "classifying";
  const showingResult = status === "result";
  const hasError = !!errorMsg;
  // If result is null, we shouldn't render the result UI anyway, but we safely optional-chain
  const meta = result?.meta;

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
          ) : meta ? (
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
              {meta.tip ? <Text style={styles.tipText}>{meta.tip}</Text> : null}
            </View>
          ) : null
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
