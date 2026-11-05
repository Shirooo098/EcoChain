import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import Ionicons from "@expo/vector-icons/Ionicons";

const ACCENT = "#6FA8DC";

type VerifyPhoneScreenProps = {
  onBack?: () => void;
  phoneNumber: string;
  onVerify: (code: string) => Promise<void>;
  onResend: () => Promise<void>;
};

export default function VerifyPhoneScreen({
  onBack,
  phoneNumber,
  onVerify,
  onResend,
}: VerifyPhoneScreenProps) {
  const insets = useSafeAreaInsets();
  const [code, setCode] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleVerify = async () => {
    if (code.trim().length < 4) {
      setError("Enter the code sent to your phone.");

      return;
    }

    setError(null);
    setVerifying(true);

    try {
      await onVerify(code.trim());
    } catch (err: any) {
      setError(err?.message || "Invalid or expired code. Please try again.");
    } finally {
      setVerifying(false);
    }
  };

  const handleResend = async () => {
    setError(null);
    setResending(true);

    try {
      await onResend();
    } catch (err: any) {
      setError(err?.message || "Couldn't resend the code. Please try again.");
    } finally {
      setResending(false);
    }
  };

  return (
    <View className="flex-1 bg-[#F5F6F5]" style={{ paddingTop: insets.top }}>
      <View className="flex-row items-center" style={styles.header}>
        <TouchableOpacity className="items-center justify-center" style={styles.backButton} onPress={onBack} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={moderateScale(20)} color="#1D1D1D" />
        </TouchableOpacity>
        <View>
          <Text className="font-bold text-[#1D1D1D]" style={styles.headerTitle}>Verify Phone Number</Text>
          <Text className="text-[#9CA3AF]" style={styles.headerSubtitle}>Confirm its really you</Text>
        </View>
      </View>

      <View className="px-5" style={styles.content}>
        <Text className="text-[#4B5563]" style={styles.bodyText}>
          We sent a verification code to{" "}
          <Text className="font-bold text-[#1D1D1D]">{phoneNumber}</Text>.
        </Text>

        <TextInput
          value={code}
          onChangeText={setCode}
          placeholder="Enter code"
          placeholderTextColor="#B0B6BE"
          keyboardType="number-pad"
          style={styles.codeInput}
          autoFocus
        />

        {error && <Text style={styles.errorText}>{error}</Text>}

        <TouchableOpacity
          className="items-center justify-center rounded-xl"
          style={[styles.verifyButton, verifying && styles.buttonDisabled]}
          onPress={handleVerify}
          disabled={verifying}
          activeOpacity={0.85}
        >
          {verifying ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text className="font-bold text-white" style={styles.verifyButtonText}>Verify</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleResend}
          disabled={resending}
          className="items-center" style={styles.resendButton}
          activeOpacity={0.7}
        >
          <Text className="font-semibold" style={styles.resendText}>
            {resending ? "Resending…" : "Didn't get a code? Resend"}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: scale(20),
    paddingVertical: verticalScale(14),
  },
  backButton: {
    width: scale(36),
    height: scale(36),
    borderRadius: scale(18),
    alignItems: "center",
    justifyContent: "center",
    marginRight: scale(12),
  },
  headerTitle: {
    fontSize: moderateScale(18),
    fontWeight: "700",
    color: "#1D1D1D",
  },
  headerSubtitle: {
    fontSize: moderateScale(13),
    color: "#9CA3AF",
    marginTop: verticalScale(2),
  },
  content: {
    paddingHorizontal: scale(20),
    paddingTop: verticalScale(16),
  },
  bodyText: {
    fontSize: moderateScale(14),
    color: "#4B5563",
    lineHeight: moderateScale(20),
    marginBottom: verticalScale(20),
  },
  codeInput: {
    backgroundColor: "#fff",
    borderRadius: scale(12),
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(14),
    fontSize: moderateScale(18),
    letterSpacing: 4,
    color: "#1D1D1D",
    textAlign: "center",
    marginBottom: verticalScale(12),
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOpacity: 0.05,
        shadowRadius: 6,
        shadowOffset: { width: 0, height: 2 },
      },
      android: { elevation: 1 },
    }),
  },
  errorText: {
    fontSize: moderateScale(12.5),
    color: "#EF4444",
    textAlign: "center",
    marginBottom: verticalScale(12),
  },
  verifyButton: {
    backgroundColor: ACCENT,
    borderRadius: scale(12),
    paddingVertical: verticalScale(15),
    alignItems: "center",
    justifyContent: "center",
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  verifyButtonText: {
    fontSize: moderateScale(15),
    fontWeight: "700",
    color: "#fff",
  },
  resendButton: {
    marginTop: verticalScale(16),
    alignItems: "center",
  },
  resendText: {
    fontSize: moderateScale(13),
    color: ACCENT,
    fontWeight: "600",
  },
});
