import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Platform,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import Ionicons from "@expo/vector-icons/Ionicons";

// Adjust this import to wherever your Better-Auth client instance lives,
// e.g. lib/auth-client.ts:
//   import { createAuthClient } from "better-auth/react";
//   export const authClient = createAuthClient({ baseURL: process.env.EXPO_PUBLIC_API_URL });
import { authClient } from "@/lib/auth-client";
import { useAuthContext } from "@/context/auth-context";

type ChangePasswordScreenProps = {
  onBack?: () => void;
  /**
   * Called right before the forced sign-out redirect fires, e.g. to show a
   * toast. Navigation itself is handled by AuthGate once the session clears,
   * not by this callback.
   */
  onSuccess?: () => void;
  /** If true, all other active sessions are logged out after the password change. */
  revokeOtherSessions?: boolean;
};

type StrengthLevel = 0 | 1 | 2 | 3 | 4;

function getPasswordStrength(password: string): StrengthLevel {
  if (!password) return 0;

  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  return score as StrengthLevel;
}

const STRENGTH_LABELS: Record<StrengthLevel, string> = {
  0: "Too weak",
  1: "Too weak",
  2: "Weak",
  3: "Good",
  4: "Strong",
};

const STRENGTH_COLORS: Record<StrengthLevel, string> = {
  0: "#E5E7EB",
  1: "#EF4444",
  2: "#F59E0B",
  3: "#EAB308",
  4: "#16A34A",
};

export default function ChangePasswordScreen({
  onBack,
  onSuccess,
  revokeOtherSessions = false,
}: ChangePasswordScreenProps) {
  const insets = useSafeAreaInsets();
  const { signOut } = useAuthContext();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const strength = useMemo(() => getPasswordStrength(newPassword), [newPassword]);

  const meetsRequirements =
    newPassword.length >= 8 &&
    /[A-Z]/.test(newPassword) &&
    /[0-9]/.test(newPassword) &&
    /[^A-Za-z0-9]/.test(newPassword);

  const passwordsMatch = newPassword.length > 0 && newPassword === confirmPassword;

  const canSubmit =
    currentPassword.length > 0 &&
    meetsRequirements &&
    passwordsMatch &&
    newPassword !== currentPassword &&
    !submitting;

  const handleSubmit = async () => {
    setError(null);

    if (!currentPassword) {
      setError("Enter your current password.");
      return;
    }
    if (!meetsRequirements) {
      setError("New password doesn't meet the requirements below.");
      return;
    }
    if (!passwordsMatch) {
      setError("New password and confirmation do not match.");
      return;
    }
    if (newPassword === currentPassword) {
      setError("New password must be different from your current password.");
      return;
    }

    setSubmitting(true);
    try {
      const { error: authError } = await authClient.changePassword({
        currentPassword,
        newPassword,
        revokeOtherSessions,
      });

      if (authError) {
        setError(authError.message ?? "Failed to update password. Please try again.");
        return;
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      Alert.alert(
        "Password updated",
        "Your password has been changed. Please sign in again with your new password.",
        [
          {
            text: "OK",
            onPress: async () => {
              onSuccess?.();
              // Force re-authentication with the new password. Clearing the
              // session flips `isAuthenticated` to false, and AuthGate (root
              // layout) picks that up and redirects to /(auth)/login on its
              // own — no manual router call needed here, which avoids the
              // navigation race we hit earlier.
              await signOut();
            },
          },
        ]
      );
    } catch (err) {
      console.error("[ChangePassword] Unexpected error:", err);
      setError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: insets.top,
          paddingBottom: insets.bottom + verticalScale(24),
        },
      ]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={onBack} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={moderateScale(20)} color="#1D1D1D" />
        </TouchableOpacity>
        <View>
          <Text style={styles.headerTitle}>Change Password</Text>
          <Text style={styles.headerSubtitle}>Keep your account secure</Text>
        </View>
      </View>

      {/* Form Card */}
      <View style={styles.card}>
        {/* Current Password */}
        <Text style={styles.label}>CURRENT PASSWORD</Text>
        <TextInput
          value={currentPassword}
          onChangeText={setCurrentPassword}
          placeholder="Enter current password"
          placeholderTextColor="#9CA3AF"
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          style={styles.lightInput}
        />

        {/* New Password */}
        <Text style={[styles.label, { marginTop: verticalScale(20) }]}>NEW PASSWORD</Text>
        <TextInput
          value={newPassword}
          onChangeText={setNewPassword}
          placeholder="At least 8 characters"
          placeholderTextColor="#D1D5DB"
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          style={styles.darkInput}
        />

        {/* Strength meter */}
        <View style={styles.strengthBarRow}>
          {[1, 2, 3, 4].map((segment) => (
            <View
              key={segment}
              style={[
                styles.strengthSegment,
                {
                  backgroundColor:
                    segment <= strength ? STRENGTH_COLORS[strength] : "#E5E7EB",
                },
              ]}
            />
          ))}
        </View>
        <Text style={styles.strengthLabel}>
          Strength: <Text style={{ color: STRENGTH_COLORS[strength] || "#9CA3AF" }}>
            {STRENGTH_LABELS[strength]}
          </Text>
        </Text>

        {/* Confirm Password */}
        <Text style={[styles.label, { marginTop: verticalScale(20) }]}>
          CONFIRM NEW PASSWORD
        </Text>
        <TextInput
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          placeholder="Re-enter new password"
          placeholderTextColor="#D1D5DB"
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          style={styles.darkInput}
        />
        {confirmPassword.length > 0 && !passwordsMatch && (
          <Text style={styles.mismatchText}>Passwords do not match</Text>
        )}
      </View>

      {/* Requirements box */}
      <View style={styles.requirementsBox}>
        <Ionicons
          name="lock-closed-outline"
          size={moderateScale(16)}
          color="#B45309"
          style={styles.requirementsIcon}
        />
        <View style={{ flex: 1 }}>
          <Text style={styles.requirementsTitle}>Password requirements</Text>
          <Text style={styles.requirementsText}>
            Use at least 8 characters with one uppercase letter, one number, and one
            symbol. Avoid reusing old passwords.
          </Text>
        </View>
      </View>

      {/* Error message */}
      {error && <Text style={styles.errorText}>{error}</Text>}

      {/* Submit */}
      <TouchableOpacity
        style={[styles.submitButton, !canSubmit && styles.submitButtonDisabled]}
        onPress={handleSubmit}
        disabled={!canSubmit}
        activeOpacity={0.8}
      >
        {submitting ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text
            style={[
              styles.submitButtonText,
              !canSubmit && styles.submitButtonTextDisabled,
            ]}
          >
            Update Password
          </Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#F5F6F5",
  },

  content: {
    paddingHorizontal: scale(20),
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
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

  card: {
    backgroundColor: "#fff",
    borderRadius: scale(18),
    padding: scale(18),
    marginTop: verticalScale(8),
    marginBottom: verticalScale(20),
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

  label: {
    fontSize: moderateScale(11.5),
    fontWeight: "700",
    color: "#9CA3AF",
    letterSpacing: 0.5,
    marginBottom: verticalScale(8),
  },

  lightInput: {
    backgroundColor: "#F3F4F6",
    borderRadius: scale(12),
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(12),
    fontSize: moderateScale(14),
    color: "#1D1D1D",
  },

  darkInput: {
    backgroundColor: "#1D1D1D",
    borderRadius: scale(12),
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(12),
    fontSize: moderateScale(14),
    color: "#fff",
  },

  strengthBarRow: {
    flexDirection: "row",
    marginTop: verticalScale(10),
    gap: scale(6),
  },

  strengthSegment: {
    flex: 1,
    height: verticalScale(4),
    borderRadius: 2,
  },

  strengthLabel: {
    fontSize: moderateScale(12),
    color: "#9CA3AF",
    marginTop: verticalScale(6),
  },

  mismatchText: {
    fontSize: moderateScale(12),
    color: "#EF4444",
    marginTop: verticalScale(6),
  },

  requirementsBox: {
    flexDirection: "row",
    backgroundColor: "#FEF9E7",
    borderRadius: scale(16),
    padding: scale(14),
    marginBottom: verticalScale(20),
  },

  requirementsIcon: {
    marginRight: scale(10),
    marginTop: verticalScale(2),
  },

  requirementsTitle: {
    fontSize: moderateScale(13.5),
    fontWeight: "700",
    color: "#92400E",
    marginBottom: verticalScale(4),
  },

  requirementsText: {
    fontSize: moderateScale(12.5),
    color: "#B45309",
    lineHeight: moderateScale(18),
  },

  errorText: {
    fontSize: moderateScale(12.5),
    color: "#EF4444",
    marginBottom: verticalScale(12),
    textAlign: "center",
  },

  submitButton: {
    backgroundColor: "#1D1D1D",
    borderRadius: scale(14),
    paddingVertical: verticalScale(15),
    alignItems: "center",
    justifyContent: "center",
  },

  submitButtonDisabled: {
    backgroundColor: "#E5E7EB",
  },

  submitButtonText: {
    fontSize: moderateScale(15),
    fontWeight: "700",
    color: "#fff",
  },

  submitButtonTextDisabled: {
    color: "#9CA3AF",
  },
});