import React, { useState, useEffect } from "react";
import {
  Animated,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { CameraView } from "expo-camera";
import { Ionicons } from "@expo/vector-icons";
import { scale } from "react-native-size-matters";
import { useIsFocused } from "@react-navigation/native";
import { useScan } from "../../hooks/useScan";
import { useReducedMotion } from "react-native-reanimated";
import { useAuthContext } from "../../context/auth-context";
import DepositPassView from "./deposit-pass-view";
import { styles } from "./scan.styles";

export type { MaterialLabel, ScanResult } from "../../lib/scan-service";

export default function Scan() {
  const reduceMotion = useReducedMotion();
  const isFocused = useIsFocused();
  const { user } = useAuthContext();
  const [showDepositPass, setShowDepositPass] = useState(false);
  const [sweepY] = useState(() => new Animated.Value(-20));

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

  useEffect(() => {
    if (!hasClassifyingPhoto || !isFocused || reduceMotion) {
      sweepY.stopAnimation();
      sweepY.setValue(-20);
      return;
    }

    const sweep = Animated.loop(
      Animated.timing(sweepY, {
        toValue: scale(320),
        duration: 1400,
        useNativeDriver: true,
      }),
    );
    sweep.start();
    return () => sweep.stop();
  }, [hasClassifyingPhoto, isFocused, reduceMotion, sweepY]);

  if (showDepositPass) {
    return (
      <DepositPassView
        userId={user?.id ?? ""}
        onBack={() => setShowDepositPass(false)}
      />
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        bounces={false}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Scan</Text>
          <Text style={styles.headerSubtitle}>
            Learn what you can recycle.
          </Text>
        </View>

        <View style={styles.scanBox}>
          <View style={styles.cornerTopLeft} pointerEvents="none" />
          <View style={styles.cornerTopRight} pointerEvents="none" />
          <View style={styles.cornerBottomLeft} pointerEvents="none" />
          <View style={styles.cornerBottomRight} pointerEvents="none" />

          {!permission ? (
            <View style={styles.permissionContainer}>
              <Text style={styles.permissionText}>Loading camera…</Text>
            </View>
          ) : !permission.granted ? (
            <View style={styles.permissionContainer}>
              <Ionicons name="camera-outline" size={38} color="#94A3B8" />
              <Text style={styles.permissionText}>
                Camera permission is required
              </Text>
              <TouchableOpacity
                style={styles.permissionButton}
                accessibilityRole="button"
                accessibilityLabel="Allow Camera"
                onPress={requestPermission}
              >
                <Text style={styles.buttonText}>Allow Camera</Text>
              </TouchableOpacity>
            </View>
          ) : !showingResult && !hasClassifyingPhoto ? (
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
              style={[
                styles.scanSweep,
                { transform: [{ translateY: sweepY }] },
              ]}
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
                : "Center one item in the frame."}
          </Text>
        )}

        <TouchableOpacity
          style={[
            styles.simulateButton,
            (isBusy || !permission?.granted) && styles.disabledButton,
          ]}
          accessibilityRole="button"
          accessibilityLabel={showingResult ? "Scan Another Item" : "Scan Item"}
          accessibilityState={{ busy: isBusy, disabled: isBusy || !permission?.granted }}
          onPress={showingResult ? reset : handleCapture}
          disabled={isBusy || !permission?.granted}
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

        <TouchableOpacity
          style={styles.actionRail}
          accessibilityRole="button"
          accessibilityLabel="Generate Deposit Pass"
          accessibilityHint="For recycling at an EcoChain kiosk."
          onPress={() => setShowDepositPass(true)}
        >
          <View style={styles.railIconContainer}>
            <Ionicons name="qr-code-outline" size={22} color="#2563EB" />
          </View>
          <View style={styles.railTextContainer}>
            <Text style={styles.railTitle}>Generate Deposit Pass</Text>
            <Text style={styles.railCaption}>
              For recycling at an EcoChain kiosk.
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#94A3B8" />
        </TouchableOpacity>

        <Text style={styles.railFootnote}>
          Points are awarded for accepted kiosk deposits.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}
