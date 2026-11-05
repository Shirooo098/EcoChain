import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  ScrollView,
  Platform,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import QRCode from "react-native-qrcode-svg";
import { scale } from "react-native-size-matters";
import {
  getCachedDepositPass,
  setCachedDepositPass,
  clearCachedDepositPass,
  getOrCreateReusableDepositPass,
  resetReusableDepositPass,
} from "../../lib/deposit-pass";
import { styles } from "./deposit-pass.styles";
import { GRADIENT_COLORS, GRADIENT_LOCATIONS } from "./scan.styles";

interface DepositPassViewProps {
  userId: string;
  onBack: () => void;
}

export default function DepositPassView({
  userId,
  onBack,
}: DepositPassViewProps) {
  const { width } = useWindowDimensions();
  const [pass, setPass] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [resetError, setResetError] = useState<string | null>(null);
  const [cacheWarning, setCacheWarning] = useState<string | null>(null);
  const [isResetting, setIsResetting] = useState(false);
  const [retryTrigger, setRetryTrigger] = useState(0);
  const operationRef = useRef(0);

  useEffect(() => {
    let active = true;
    const operation = ++operationRef.current;

    async function loadPass() {
      if (userId) {
        const cached = await getCachedDepositPass(userId);

        if (!active || operation !== operationRef.current) return;

        if (cached) {
          setPass(cached);
          setLoading(false);
        }
      }

      try {
        const result = await getOrCreateReusableDepositPass();

        if (!active || operation !== operationRef.current) return;
        setPass(result.depositPass);
        setError(null);
        setLoading(false);

        if (userId) {
          const saved = await setCachedDepositPass(userId, result.depositPass);

          if (!active || operation !== operationRef.current) return;

          if (!saved) {
            await clearCachedDepositPass();

            if (!active || operation !== operationRef.current) return;
            setCacheWarning(
              "Offline availability could not be saved on this device.",
            );
          }
        }
      } catch (err: unknown) {
        if (active && operation === operationRef.current) {
          setError(
            (err as Error)?.message ||
              "Unable to generate Deposit Pass. Check your connection and try again.",
          );
          setLoading(false);
        }
      }
    }

    void loadPass();

    return () => {
      active = false;
      operationRef.current += 1;
    };
  }, [userId, retryTrigger]);

  const handleRetry = () => {
    setLoading(true);
    setError(null);
    setResetError(null);
    setCacheWarning(null);
    setRetryTrigger((prev) => prev + 1);
  };

  const performReset = async () => {
    const operation = ++operationRef.current;
    setIsResetting(true);
    setResetError(null);
    setCacheWarning(null);

    try {
      const cleared = await clearCachedDepositPass();

      if (operation !== operationRef.current) return;

      if (!cleared) {
        const msg = "Unable to prepare a safe reset. Please try again.";
        setResetError(msg);
        Alert.alert("Reset Failed", msg);

        return;
      }

      const result = await resetReusableDepositPass();

      if (operation !== operationRef.current) return;
      setPass(result.depositPass);

      if (userId) {
        const saved = await setCachedDepositPass(userId, result.depositPass);

        if (operation !== operationRef.current) return;

        if (!saved) {
          await clearCachedDepositPass();

          if (operation !== operationRef.current) return;
          setCacheWarning(
            "Offline availability could not be saved on this device.",
          );
        }
      }

      Alert.alert(
        "Pass Reset",
        "Your new Deposit Pass is ready. Any previous screenshots have been invalidated.",
      );
    } catch {
      try {
        const current = await getOrCreateReusableDepositPass();

        if (operation !== operationRef.current) return;
        setPass(current.depositPass);

        if (userId) {
          const saved = await setCachedDepositPass(userId, current.depositPass);

          if (operation !== operationRef.current) return;

          if (!saved) {
            await clearCachedDepositPass();

            if (operation !== operationRef.current) return;
            setCacheWarning(
              "Offline availability could not be saved on this device.",
            );
          }
        }
      } catch {
        if (operation !== operationRef.current) return;
        await clearCachedDepositPass();

        if (operation !== operationRef.current) return;

        const msg =
          "Reset status could not be confirmed. Reconnect before using this QR.";

        setResetError(msg);
        Alert.alert("Check Deposit Pass", msg);
      }
    } finally {
      if (operation === operationRef.current) setIsResetting(false);
    }
  };

  const handleResetPress = () => {
    Alert.alert(
      "Reset Deposit Pass",
      "Are you sure you want to reset your Deposit Pass? Prior screenshots will be invalidated.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Reset Pass",
          style: "destructive",
          onPress: () => {
            void performReset();
          },
        },
      ],
    );
  };

  return (
    <LinearGradient
      colors={GRADIENT_COLORS}
      locations={GRADIENT_LOCATIONS}
      style={styles.qrGradientContainer}
    >
      <SafeAreaView style={styles.qrSafeArea} edges={["top", "bottom"]}>
        <ScrollView
          contentContainerStyle={[
            styles.qrScrollContent,
            Platform.OS === "android" && styles.qrAndroidScrollContent,
          ]}
          bounces={false}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.qrTopBar}>
            <TouchableOpacity
              style={styles.qrBackButton}
              accessibilityRole="button"
              accessibilityLabel="Back to Scan Item"
              onPress={onBack}
            >
              <Ionicons name="arrow-back" size={22} color="#101010" />
              <Text style={styles.qrBackButtonText}>Back to Scan Item</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.qrHeader}>
            <Text style={styles.qrTitle}>Your Deposit Pass</Text>
            <Text style={styles.qrSubtitle}>
              Show this QR code at an EcoLekta kiosk.
            </Text>
          </View>

          {loading && !pass ? (
            <View style={styles.qrCenterContainer}>
              <ActivityIndicator size="large" color="#101010" />
              <Text style={styles.qrLoadingText}>Loading your deposit pass…</Text>
            </View>
          ) : error && !pass ? (
            <View style={styles.qrCenterContainer}>
              <View style={styles.qrErrorCard}>
                <Ionicons name="alert-circle-outline" size={48} color="#C0392B" />
                <Text style={styles.qrErrorText}>{error}</Text>
              </View>
              <TouchableOpacity
                style={styles.qrRetryButton}
                accessibilityRole="button"
                accessibilityLabel="Retry"
                onPress={handleRetry}
              >
                <Text style={styles.qrRetryButtonText}>Retry</Text>
              </TouchableOpacity>
            </View>
          ) : pass ? (
            <View style={styles.qrBody}>
              <View style={styles.qrCard}>
                <QRCode
                  value={JSON.stringify({ depositPass: pass })}
                  size={Math.min(220, width - scale(76) - 2)}
                  color="#000000"
                  backgroundColor="#FFFFFF"
                />
              </View>

              <View
                style={[
                  styles.statusBadge,
                  resetError ? styles.statusWarningBadge : null,
                ]}
              >
                <Ionicons
                  name={resetError ? "alert-circle" : "checkmark-circle"}
                  size={16}
                  color={resetError ? "#B45309" : "#18834D"}
                />
                <Text
                  style={[
                    styles.statusText,
                    resetError ? styles.statusWarningText : null,
                  ]}
                >
                  {resetError ? "Check before use" : "Ready to reuse · No expiry"}
                </Text>
              </View>

              <Text style={styles.guidanceText}>
                Take a screenshot to keep this pass available when your phone is
                offline.
              </Text>

              {cacheWarning ? (
                <Text style={styles.warningText}>{cacheWarning}</Text>
              ) : null}

              {resetError ? (
                <Text style={styles.resetErrorText}>{resetError}</Text>
              ) : null}

              <TouchableOpacity
                style={styles.resetButton}
                accessibilityRole="button"
                accessibilityLabel="Reset Deposit Pass"
                accessibilityState={{ busy: isResetting, disabled: isResetting }}
                disabled={isResetting}
                onPress={handleResetPress}
              >
                {isResetting ? (
                  <ActivityIndicator size="small" color="#1D1D1D" />
                ) : (
                  <Text style={styles.resetButtonText}>Reset Deposit Pass</Text>
                )}
              </TouchableOpacity>
            </View>
          ) : null}
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}
