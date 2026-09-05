import React from "react";
import {
  Animated,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
} from "react-native";

import { CameraView } from "expo-camera";
import { Ionicons } from "@expo/vector-icons";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import { useIsFocused } from "@react-navigation/native";
import { useScan } from "../../hooks/useScan";
import { useReducedMotion } from "react-native-reanimated";

export type { MaterialLabel, ScanResult } from "../../lib/scan-service";

export default function Scan() {
  const reduceMotion = useReducedMotion();
  const isFocused = useIsFocused();
  const sweepY = React.useRef(new Animated.Value(-20)).current;
  const {
    permission,
    requestPermission,
    cameraRef,
    status,
    capturedPhoto,
    result,
    errorMsg,
    meta,
    isBusy,
    showingResult,
    hasError,
    handleCapture,
    reset,
  } = useScan();
  const hasClassifyingPhoto = status === "classifying" && Boolean(capturedPhoto);

  React.useEffect(() => {
    if (!hasClassifyingPhoto || !isFocused || reduceMotion) {
      sweepY.stopAnimation();
      sweepY.setValue(-20);
      return;
    }

    const sweep = Animated.loop(Animated.timing(sweepY, {
      toValue: scale(380),
      duration: 1400,
      useNativeDriver: true,
    }));
    sweep.start();
    return () => sweep.stop();
  }, [hasClassifyingPhoto, isFocused, reduceMotion, sweepY]);

  if (!permission) {
    return <View />;
  }

  if (!permission.granted) {
    return (
      <View className="flex-1 items-center justify-center bg-black" style={{ paddingHorizontal: scale(20) }}>
        <Text style={styles.permissionText}>Camera permission is required</Text>

        <TouchableOpacity
          style={styles.simulateButton}
          accessibilityRole="button"
          accessibilityLabel="Allow Camera"
          onPress={requestPermission}
        >
          <Text style={styles.buttonText}>Allow Camera</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-black">
      {/* Everything outside the scan box is solid black — no camera renders here */}
      <View className="flex-1 items-center justify-center">
        {/* Scanner box — the camera / captured photo only render inside here */}
        <View style={styles.scanBox}>
          {!showingResult && !hasClassifyingPhoto ? (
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
          {hasClassifyingPhoto && isFocused && !reduceMotion ? (
            <Animated.View
              pointerEvents="none"
              style={[styles.scanSweep, { transform: [{ translateY: sweepY }] }]}
            />
          ) : null}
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
          accessibilityRole="button"
          accessibilityLabel={showingResult ? "Scan another item" : "Scan item"}
          accessibilityState={{ busy: isBusy, disabled: isBusy }}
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
  scanSweep: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: "#6FA8DC",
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
    height: 48,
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
    marginTop: verticalScale(5),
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
