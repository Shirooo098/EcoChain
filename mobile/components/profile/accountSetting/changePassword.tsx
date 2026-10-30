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
import { useAuth } from "@/hooks/use-auth";

const INFO_LIGHT = "#DCEEFF";
const INFO_ACCENT = "#4F82B3";
const ERROR_COLOR = "#EF4444";
const MET_COLOR = "#16A34A";
const UNMET_COLOR = "#B0B6BE";

type ChangePasswordScreenProps = {
  onBack?: () => void;
  onSuccess?: () => void;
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

interface RequirementCheck {
  key: string;
  label: string;
  met: boolean;
}

export default function ChangePasswordScreen({
  onBack,
  onSuccess,
  revokeOtherSessions = false,
}: ChangePasswordScreenProps) {
  const insets = useSafeAreaInsets();
  const { signOut } = useAuth();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Tracks which fields the user has actually interacted with, so error
  // text only appears after they've had a chance to type — not the instant
  // the screen loads with everything empty.
  const [touched, setTouched] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  const strength = useMemo(() => getPasswordStrength(newPassword), [newPassword]);

  const requirements: RequirementCheck[] = [
    { key: "length", label: "At least 8 characters", met: newPassword.length >= 8 },
    { key: "upper", label: "One uppercase letter", met: /[A-Z]/.test(newPassword) },
    { key: "number", label: "One number", met: /[0-9]/.test(newPassword) },
    { key: "symbol", label: "One symbol", met: /[^A-Za-z0-9]/.test(newPassword) },
  ];

  const meetsRequirements = requirements.every((r) => r.met);
  const passwordsMatch = newPassword.length > 0 && newPassword === confirmPassword;

  const samePassword =
    newPassword.length > 0 && currentPassword.length > 0 && newPassword === currentPassword;

  const canSubmit =
    currentPassword.length > 0 &&
    meetsRequirements &&
    passwordsMatch &&
    !samePassword &&
    !submitting;

  // Field-level messages, shown only once that field has been touched —
  // this is the actual fix: the person can now see exactly what's wrong
  // with each field as they type, instead of a silently-disabled button.
  const currentPasswordError =
    touched.current && !currentPassword ? "Enter your current password." : null;

  const newPasswordError =
    touched.new && newPassword.length > 0 && samePassword
      ? "New password must be different from your current password."
      : null;

  const confirmPasswordError =
    touched.confirm && confirmPassword.length > 0 && !passwordsMatch
      ? "Passwords do not match."
      : null;

  const handleSubmit = async () => {
    setError(null);
    setTouched({ current: true, new: true, confirm: true });

    if (!canSubmit) {
      // Give a single summary if they somehow trigger submit while invalid
      // (e.g. pressing Enter on a hardware keyboard) — the field-level
      // messages above already cover the specifics.
      setError("Please fix the highlighted fields before continuing.");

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
      setTouched({ current: false, new: false, confirm: false });

      Alert.alert(
        "Password updated",
        "Your password has been changed. Please sign in again with your new password.",
        [
          {
            text: "OK",
            onPress: async () => {
              onSuccess?.();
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
      className="flex-1 bg-[#F5F6F5]"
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
      <View className="flex-row items-center" style={styles.header}>
        <TouchableOpacity className="items-center justify-center" style={styles.backButton} onPress={onBack} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={moderateScale(20)} color="#1D1D1D" />
        </TouchableOpacity>
        <View>
          <Text className="font-bold text-[#1D1D1D]" style={styles.headerTitle}>Change Password</Text>
          <Text className="text-[#9CA3AF]" style={styles.headerSubtitle}>Keep your account secure</Text>
        </View>
      </View>

      {/* Form Card */}
      <View className="rounded-xl bg-white" style={styles.card}>
        {/* Current Password */}
        <Text className="font-bold tracking-wide text-[#9CA3AF]" style={styles.label}>CURRENT PASSWORD</Text>
        <TextInput
          value={currentPassword}
          onChangeText={setCurrentPassword}
          onBlur={() => setTouched((t) => ({ ...t, current: true }))}
          placeholder="Enter current password"
          placeholderTextColor="#9CA3AF"
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          style={[styles.lightInput, currentPasswordError && styles.inputError]}
        />
        {currentPasswordError && (
          <Text style={styles.fieldErrorText}>{currentPasswordError}</Text>
        )}

        {/* New Password */}
        <Text className="font-bold tracking-wide text-[#9CA3AF]" style={[styles.label, { marginTop: verticalScale(20) }]}>NEW PASSWORD</Text>
        <TextInput
          value={newPassword}
          onChangeText={setNewPassword}
          onBlur={() => setTouched((t) => ({ ...t, new: true }))}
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

        {/* Requirements checklist — shows exactly what's still missing,
            updating live as the person types, instead of a static
            paragraph they have to re-read and self-check against. */}
        {newPassword.length > 0 && (
          <View style={styles.checklist}>
            {requirements.map((req) => (
              <View key={req.key} style={styles.checklistRow}>
                <Ionicons
                  name={req.met ? "checkmark-circle" : "ellipse-outline"}
                  size={moderateScale(15)}
                  color={req.met ? MET_COLOR : UNMET_COLOR}
                />
                <Text
                  style={[
                    styles.checklistText,
                    { color: req.met ? MET_COLOR : UNMET_COLOR },
                  ]}
                >
                  {req.label}
                </Text>
              </View>
            ))}
          </View>
        )}

        {newPasswordError && (
          <Text style={styles.fieldErrorText}>{newPasswordError}</Text>
        )}

        {/* Confirm Password */}
        <Text
          className="font-bold tracking-wide text-[#9CA3AF]"
          style={[styles.label, { marginTop: verticalScale(20) }]}
        >
          CONFIRM NEW PASSWORD
        </Text>
        <TextInput
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          onBlur={() => setTouched((t) => ({ ...t, confirm: true }))}
          placeholder="Re-enter new password"
          placeholderTextColor="#D1D5DB"
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          style={[styles.darkInput, confirmPasswordError && styles.inputError]}
        />
        {confirmPasswordError && (
          <Text style={styles.fieldErrorText}>{confirmPasswordError}</Text>
        )}
        {touched.confirm && confirmPassword.length > 0 && passwordsMatch && (
          <View style={styles.matchRow}>
            <Ionicons name="checkmark-circle" size={moderateScale(14)} color={MET_COLOR} />
            <Text style={styles.matchText}>Passwords match</Text>
          </View>
        )}
      </View>

      {/* Requirements box */}
      <View className="flex-row rounded-xl" style={styles.requirementsBox}>
        <Ionicons
          name="lock-closed-outline"
          size={moderateScale(16)}
          color={INFO_ACCENT}
          style={styles.requirementsIcon}
        />
        <View className="flex-1">
          <Text className="font-bold" style={styles.requirementsTitle}>Password requirements</Text>
          <Text className="text-[#4F82A0]" style={styles.requirementsText}>
            Use at least 8 characters with one uppercase letter, one number, and one
            symbol. Avoid reusing old passwords.
          </Text>
        </View>
      </View>

      {/* Error message */}
      {error && <Text style={styles.errorText}>{error}</Text>}

      {/* Submit */}
      <TouchableOpacity
        className="items-center justify-center rounded-2xl"
        style={[styles.submitButton, !canSubmit && { backgroundColor: "#E5E7EB" }]}
        onPress={handleSubmit}
        activeOpacity={0.8}
      >
        {submitting ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text className="font-bold text-white"
            style={[styles.submitButtonText, !canSubmit && { color: "#9CA3AF" }]}
          >
            Update Password
          </Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({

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
    borderRadius: scale(12),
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
    borderRadius: scale(12),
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

  inputError: {
    borderWidth: 1.5,
    borderColor: ERROR_COLOR,
  },

  fieldErrorText: {
    fontSize: moderateScale(12),
    color: ERROR_COLOR,
    marginTop: verticalScale(6),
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

  checklist: {
    marginTop: verticalScale(12),
    gap: verticalScale(6),
  },

  checklistRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: scale(6),
  },

  checklistText: {
    fontSize: moderateScale(12.5),
    fontWeight: "500",
  },

  matchRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: scale(6),
    marginTop: verticalScale(6),
  },

  matchText: {
    fontSize: moderateScale(12),
    color: MET_COLOR,
    fontWeight: "500",
  },

  requirementsBox: {
    flexDirection: "row",
    backgroundColor: INFO_LIGHT,
    borderRadius: scale(12),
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
    color: INFO_ACCENT,
    marginBottom: verticalScale(4),
  },

  requirementsText: {
    fontSize: moderateScale(12.5),
    color: INFO_ACCENT,
    lineHeight: moderateScale(18),
  },

  errorText: {
    fontSize: moderateScale(12.5),
    color: ERROR_COLOR,
    marginBottom: verticalScale(12),
    textAlign: "center",
  },

  submitButton: {
    backgroundColor: "#1D1D1D",
    borderRadius: scale(14),
    paddingVertical: verticalScale(15),
    alignItems: "center",
    justifyContent: "center",
    marginBottom: verticalScale(54),
  },


  submitButtonText: {
    fontSize: moderateScale(15),
    fontWeight: "700",
    color: "#fff",
  },

});
