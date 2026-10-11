
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
} from "react-native";
import QRCode from "react-native-qrcode-svg";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  scale,
  verticalScale,
  moderateScale,
} from "react-native-size-matters";
import Ionicons from "@expo/vector-icons/Ionicons";

import {
  getOrCreateReusableDepositPass,
  resetReusableDepositPass,
} from "@/lib/deposit-pass";

const ACCENT = "#2F5D8A";

export default function KioskPass() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [depositPass, setDepositPass] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadPass = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await getOrCreateReusableDepositPass();
      setDepositPass(response.depositPass);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load deposit pass.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;

    const fetchInitialPass = async () => {
      try {
        const response = await getOrCreateReusableDepositPass();

        if (!cancelled) {
          setDepositPass(response.depositPass);
        }
      } catch (err: unknown) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load deposit pass.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void fetchInitialPass();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleResetPass = () => {
    Alert.alert(
      "Reset Deposit Pass",
      "Your current QR code will be invalidated. Do you want to generate a new one?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Reset",
          style: "destructive",
          onPress: async () => {
            setLoading(true);
            setError(null);

            try {
              const response = await resetReusableDepositPass();

              setDepositPass(response.depositPass);

              Alert.alert(
                "Success",
                "Your new deposit pass has been generated.",
              );
            } catch (err: unknown) {
              setError(
                err instanceof Error
                  ? err.message
                  : "Unable to reset deposit pass.",
              );
            } finally {
              setLoading(false);
            }
          },
        },
      ],
    );
  };

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: insets.top + verticalScale(6),
          paddingBottom: insets.bottom + verticalScale(80),
        },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
          activeOpacity={0.6}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Ionicons
            name="arrow-back"
            size={moderateScale(20)}
            color="#1A2230"
          />
        </TouchableOpacity>

        <View>
          <Text style={styles.headerTitle}>
            Kiosk pass
          </Text>

          <Text style={styles.headerSubtitle}>
            Your digital recycling pass
          </Text>
        </View>
      </View>

      {/* QR code card */}
      <View style={[styles.card, styles.qrCard]}>
        <View style={styles.qrIconWrap}>
          <Ionicons
            name="qr-code-outline"
            size={moderateScale(26)}
            color={ACCENT}
          />
        </View>

        <Text style={styles.qrTitle}>
          Your EcoChain QR Code
        </Text>

        <Text style={styles.qrDescription}>
          Present this code at an EcoChain smart kiosk
          to identify your account.
        </Text>

        {/* QR Code */}
        <View style={styles.qrContainer}>
          {loading ? (
            <View style={styles.qrPlaceholder}>
              <ActivityIndicator
                size="large"
                color={ACCENT}
              />
              <Text style={styles.loadingText}>
                Loading your pass...
              </Text>
            </View>
          ) : depositPass ? (
            <QRCode
              value={JSON.stringify({
                depositPass,
              })}
              size={scale(220)}
              backgroundColor="#FFFFFF"
              color="#1A2230"
            />
          ) : (
            <View style={styles.qrPlaceholder}>
              <Ionicons
                name="alert-circle-outline"
                size={moderateScale(30)}
                color="#B45353"
              />

              <Text style={styles.errorText}>
                {error ?? "Unable to display QR code."}
              </Text>
            </View>
          )}
        </View>

        {/* Status */}
        {depositPass && !loading && (
          <View style={styles.statusContainer}>
            <Ionicons
              name="checkmark-circle"
              size={moderateScale(17)}
              color={ACCENT}
            />

            <Text style={styles.statusText}>
              Reusable deposit pass
            </Text>
          </View>
        )}

        <Text style={styles.qrNote}>
          This QR code remains valid until you reset it.
        </Text>
      </View>

      {/* Instructions */}
      <View style={[styles.card, styles.instructionsCard]}>
        <View style={styles.instructionsHeader}>
          <Ionicons
            name="information-circle-outline"
            size={moderateScale(20)}
            color={ACCENT}
          />

          <Text style={styles.instructionsTitle}>
            How to use your pass
          </Text>
        </View>

        <Text style={styles.instructionText}>
          1. Visit an EcoChain smart kiosk.
        </Text>

        <Text style={styles.instructionText}>
          2. Present your QR code to the scanner.
        </Text>

        <Text style={styles.instructionText}>
          3. Follow the kiosk instructions to deposit recyclables.
        </Text>
      </View>

      {/* Refresh button */}
      <TouchableOpacity
        style={[
          styles.primaryButton,
          loading && styles.disabledButton,
        ]}
        onPress={() => void loadPass()}
        disabled={loading}
        activeOpacity={0.8}
      >
        <Ionicons
          name="refresh-outline"
          size={moderateScale(19)}
          color="#FFFFFF"
        />

        <Text style={styles.primaryButtonText}>
          {loading ? "Loading..." : "Refresh pass"}
        </Text>
      </TouchableOpacity>

      {/* Reset button */}
      <TouchableOpacity
        style={[
          styles.secondaryButton,
          loading && styles.disabledButton,
        ]}
        onPress={handleResetPass}
        disabled={loading}
        activeOpacity={0.8}
      >
        <Ionicons
          name="refresh-circle-outline"
          size={moderateScale(20)}
          color="#B45353"
        />

        <Text style={styles.secondaryButtonText}>
          Reset QR code
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#EAF0F8",
  },

  content: {
    paddingHorizontal: scale(16),
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: verticalScale(10),
    marginBottom: verticalScale(14),
  },

  backButton: {
    width: scale(32),
    height: scale(32),
    alignItems: "center",
    justifyContent: "center",
    marginRight: scale(8),
  },

  headerTitle: {
    fontSize: moderateScale(16),
    fontWeight: "700",
    color: "#1A2230",
  },

  headerSubtitle: {
    fontSize: moderateScale(11),
    color: "#6B7A90",
    marginTop: verticalScale(2),
  },

  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: scale(12),
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "#DDE4EE",
    overflow: "hidden",
  },

  qrCard: {
    alignItems: "center",
    paddingVertical: verticalScale(24),
    paddingHorizontal: scale(16),
    marginBottom: verticalScale(16),
  },

  qrIconWrap: {
    width: scale(56),
    height: scale(56),
    borderRadius: scale(12),
    backgroundColor: "#DCE6F4",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: verticalScale(14),
  },

  qrTitle: {
    fontSize: moderateScale(16),
    fontWeight: "700",
    color: "#1A2230",
    textAlign: "center",
    marginBottom: verticalScale(8),
  },

  qrDescription: {
    fontSize: moderateScale(12),
    lineHeight: moderateScale(19),
    color: "#6B7A90",
    textAlign: "center",
    marginBottom: verticalScale(20),
  },

  qrContainer: {
    backgroundColor: "#FFFFFF",
    padding: scale(12),
    borderRadius: scale(12),
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "#E3E8EF",
    alignItems: "center",
    justifyContent: "center",
  },

  qrPlaceholder: {
    width: scale(220),
    height: scale(220),
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: scale(12),
  },

  loadingText: {
    fontSize: moderateScale(11),
    color: "#6B7A90",
    marginTop: verticalScale(12),
  },

  errorText: {
    fontSize: moderateScale(11),
    color: "#B45353",
    textAlign: "center",
    marginTop: verticalScale(12),
  },

  statusContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: scale(6),
    marginTop: verticalScale(18),
  },

  statusText: {
    fontSize: moderateScale(12),
    fontWeight: "600",
    color: ACCENT,
  },

  qrNote: {
    fontSize: moderateScale(11),
    color: "#6B7A90",
    textAlign: "center",
    marginTop: verticalScale(10),
  },

  instructionsCard: {
    padding: scale(16),
    marginBottom: verticalScale(20),
  },

  instructionsHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: scale(8),
    marginBottom: verticalScale(14),
  },

  instructionsTitle: {
    fontSize: moderateScale(13),
    fontWeight: "700",
    color: "#1A2230",
  },

  instructionText: {
    fontSize: moderateScale(12),
    lineHeight: moderateScale(20),
    color: "#6B7A90",
    marginBottom: verticalScale(8),
  },

  primaryButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: scale(10),
    backgroundColor: ACCENT,
    borderRadius: scale(12),
    paddingVertical: verticalScale(16),
    marginBottom: verticalScale(12),
  },

  primaryButtonText: {
    fontSize: moderateScale(13),
    fontWeight: "700",
    color: "#FFFFFF",
  },

  secondaryButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: scale(10),
    backgroundColor: "#FFFFFF",
    borderRadius: scale(12),
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "#DDE4EE",
    paddingVertical: verticalScale(16),
  },

  secondaryButtonText: {
    fontSize: moderateScale(13),
    fontWeight: "700",
    color: "#B45353",
  },

  disabledButton: {
    opacity: 0.5,
  },
});
