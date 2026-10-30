import React, { useState, useEffect } from "react";
import {
  Animated,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  Alert,
  Linking,
  Platform,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { CameraView } from "expo-camera";
import { Ionicons } from "@expo/vector-icons";
import { useIsFocused } from "expo-router";
import { scale } from "react-native-size-matters";
import { LinearGradient } from "expo-linear-gradient";
import { useScan } from "../../hooks/useScan";
import { useReducedMotion } from "react-native-reanimated";
import { useAuthContext } from "../../context/auth-context";
import DepositPassView from "./deposit-pass-view";
import { styles, GRADIENT_COLORS, GRADIENT_LOCATIONS } from "./scan.styles";

export type { MaterialLabel, ScanResult } from "../../lib/scan-service";

export default function Scan() {
  const { width } = useWindowDimensions();
  const cameraWidth = Math.min(width - scale(40), 420);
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
    <LinearGradient
      colors={GRADIENT_COLORS}
      locations={GRADIENT_LOCATIONS}
      style={styles.gradientContainer}
    >
      <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            Platform.OS === "android" && styles.androidScrollContent,
          ]}
          bounces={false}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Scan</Text>
            <Text style={styles.headerSubtitle}>
              Learn what you can recycle.
            </Text>
          </View>

          <View
            style={[
              styles.scanBox,
              { width: cameraWidth, height: (cameraWidth * 320) / 310 },
            ]}
          >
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
                <Ionicons name="camera-outline" size={38} color="#CBD5E1" />
                <Text style={styles.permissionText}>
                  {permission.canAskAgain
                    ? "Camera permission is required"
                    : "Enable camera access in Settings to scan an item"}
                </Text>
                <TouchableOpacity
                  style={styles.permissionButton}
                  accessibilityRole="button"
                  accessibilityLabel={
                    permission.canAskAgain ? "Allow Camera" : "Open Settings"
                  }
                  onPress={
                    permission.canAskAgain
                      ? requestPermission
                      : () => {
                          void Linking.openSettings().catch(() =>
                            Alert.alert(
                              "Settings unavailable",
                              "Open your device settings to allow camera access.",
                            ),
                          );
                        }
                  }
                >
                  <Text style={styles.permissionButtonText}>
                    {permission.canAskAgain ? "Allow Camera" : "Open Settings"}
                  </Text>
                </TouchableOpacity>
              </View>
            ) : !showingResult && !hasClassifyingPhoto && isFocused ? (
              <CameraView
                ref={cameraRef}
                style={StyleSheet.absoluteFill}
                facing="back"
              />
            ) : !showingResult && !hasClassifyingPhoto ? null : capturedPhoto ? (
              <Image
                source={{ uri: capturedPhoto?.uri }}
                style={StyleSheet.absoluteFill}
                resizeMode="cover"
              />
            ) : (
              <Ionicons name="camera-outline" size={38} color="#CBD5E1" />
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
              <View style={[styles.resultCard, { width: cameraWidth }]}>
                <Text style={styles.errorText}>{errorMsg}</Text>
              </View>
            ) : (
              <View style={[styles.resultCard, { width: cameraWidth }]}>
                <Text style={styles.resultTitle}>{meta.label}</Text>
                <Text style={styles.resultConfidence}>
                  {result
                    ? `${Math.round(result.confidence * 100)}% confidence`
                    : ""}
                </Text>
                {meta.tip ? <Text style={styles.tipText}>{meta.tip}</Text> : null}
              </View>
            )
          ) : (
            <View style={[styles.instructionContainer, { width: cameraWidth }]}>
              <Text style={styles.description}>
                {status === "capturing"
                  ? "Capturing…"
                  : status === "classifying"
                    ? "Identifying material…"
                    : "Center one item in the frame."}
              </Text>
            </View>
          )}

          <TouchableOpacity
            style={[
              styles.simulateButton,
              { width: Math.min(cameraWidth, scale(240)) },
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
              color="#1D1D1D"
            />
            <Text style={styles.buttonText}>
              {showingResult ? "Scan Another Item" : "Scan Item"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionRail, { width: cameraWidth }]}
            accessibilityRole="button"
            accessibilityLabel="Generate Deposit Pass"
            accessibilityHint="For recycling at an EcoLekta kiosk."
            onPress={() => setShowDepositPass(true)}
          >
            <View style={styles.railIconContainer}>
              <Ionicons name="qr-code-outline" size={22} color="#1D1D1D" />
            </View>
            <View style={styles.railTextContainer}>
              <Text style={styles.railTitle}>Generate Deposit Pass</Text>
              <Text style={styles.railCaption}>
                For recycling at an EcoLekta kiosk.
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#8E9892" />
          </TouchableOpacity>

          <Text style={styles.railFootnote}>
            Points are awarded for accepted kiosk deposits.
          </Text>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}
