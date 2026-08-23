import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useAuthTransition } from "@/context/auth-transition-context";
import { authClient } from "@/lib/auth-client";
import { forgotPasswordSchema, type ForgotPasswordFormData } from "@/utils/validation";

const COLORS = {
  bg: "#FFFFFF",
  card: "#F7F8F6",
  headline: "#1C2B22",
  accentGreen: "#4B7A57",
  label: "#37423B",
  text: "#1C2B22",
  placeholder: "#9CA3A0",
  muted: "#9A9A93",
  border: "#E3DFD3",
  btnBg: "#6EA4D7",
  white: "#FFFFFF",
  danger: "#B3423A",
  dangerBg: "#F6E7E4",
  dangerBorder: "#E7C9C3",
  success: "#3F6B4F",
  successBg: "#E8EFE7",
  successBorder: "#CFE0CC",
} as const;

const HEADLINE_FONT = Platform.select({
  ios: "Georgia",
  android: "serif",
  default: "Georgia",
});

const BASE_WIDTH = 375;

function useScale() {
  const { width, height, fontScale } = useWindowDimensions();
  const shortestSide = Math.min(width, height);
  const rawScale = shortestSide / BASE_WIDTH;
  const scale = Math.min(Math.max(rawScale, 0.85), 1.35);

  const s = (size: number) => Math.round(size * scale);
  const fs = (size: number) => Math.round(size * scale * Math.min(fontScale, 1.2));

  return { s, fs, isTablet: shortestSide >= 600 };
}

export default function ForgotPassword() {
  const router = useRouter();
  const { goBackToWelcome } = useAuthTransition();
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const { s, fs, isTablet } = useScale();

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: "",
    },
  });

  const onSubmit = async (data: ForgotPasswordFormData) => {
    setGlobalError(null);
    setSuccessMessage(null);
    try {
      const forgetPwd = (authClient as any).forgetPassword || (authClient as any).resetPassword;
      const res = await forgetPwd({
        email: data.email,
        redirectTo: "ecochain://login",
      });

      if (res?.error) {
        setGlobalError(res.error.message || "Failed to submit password reset request.");
        return;
      }

      setSuccessMessage("Password reset instructions have been sent to your email address.");
    } catch (err: any) {
      setGlobalError(err?.message || "An unexpected error occurred while requesting reset.");
    }
  };

  const styles = createStyles(s, fs, isTablet);

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.formWrapper}>
            <View style={styles.topBar}>
              <TouchableOpacity
  style={styles.backBtn}
  onPress={() => {
    if (router.canGoBack()) {
      router.back();
    } else {
      goBackToWelcome();
    }
  }}
  activeOpacity={0.7}
  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
>
  <Ionicons name="arrow-back" size={fs(18)} color={COLORS.text} />
</TouchableOpacity>
            </View>

            <View style={styles.header}>
              <Text style={styles.eyebrow}>Account recovery</Text>
              <Text style={styles.headline}>
                Reset your{"\n"}password.
              </Text>
              <Text style={styles.subtitle}>
                Enter the email tied to your EcoChain account and we&apos;ll
                send a secure reset link.
              </Text>
            </View>

            {globalError ? (
              <View style={styles.errorBanner}>
                <Text style={styles.errorText}>{globalError}</Text>
              </View>
            ) : null}

            {successMessage ? (
              <View style={styles.successBanner}>
                <Text style={styles.successText}>{successMessage}</Text>
              </View>
            ) : null}

            <View style={styles.field}>
              <Text style={styles.label}>Email</Text>
              <Controller
                control={control}
                name="email"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    style={styles.input}
                    placeholder="e.g. juan@email.com"
                    placeholderTextColor={COLORS.placeholder}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    value={value}
                    editable={!isSubmitting}
                  />
                )}
              />
              {errors.email && <Text style={styles.fieldError}>{errors.email.message}</Text>}
            </View>

            <TouchableOpacity
              style={[styles.submitBtn, isSubmitting && styles.submitBtnDisabled]}
              onPress={handleSubmit(onSubmit)}
              disabled={isSubmitting}
              activeOpacity={0.85}
            >
              {isSubmitting ? (
                <ActivityIndicator color={COLORS.white} />
              ) : (
                <Text style={styles.submitText}>Send reset link</Text>
              )}
            </TouchableOpacity>

            <View style={styles.footerRow}>
              <Text style={styles.footerText}>Remembered it? </Text>
              <TouchableOpacity
  onPress={() => {
    if (router.canGoBack()) {
      router.back();
    } else {
      goBackToWelcome();
    }
  }}
>
  <Text style={styles.footerLink}>Back to sign in</Text>
</TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function createStyles(s: (n: number) => number, fs: (n: number) => number, isTablet: boolean) {
  return StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: COLORS.bg,
    },
    scrollContent: {
      flexGrow: 1,
      paddingHorizontal: s(24),
      paddingTop: s(8),
      paddingBottom: s(32),
    },
    formWrapper: {
      width: "100%",
      maxWidth: isTablet ? 480 : undefined,
      alignSelf: "center",
      flex: 1,
    },
    topBar: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: s(28),
    },
    backBtn: {
      width: s(40),
      height: s(40),
      borderRadius: s(20),
      backgroundColor: COLORS.bg,
      borderWidth: 1,
      borderColor: COLORS.border,
      alignItems: "center",
      justifyContent: "center",
    },
    header: {
      marginBottom: s(24),
    },
    eyebrow: {
      fontSize: fs(13.5),
      fontWeight: "700",
      color: COLORS.accentGreen,
      marginBottom: s(8),
    },
    headline: {
      fontFamily: HEADLINE_FONT,
      fontSize: fs(34),
      lineHeight: fs(40),
      fontWeight: "700",
      color: COLORS.headline,
      marginBottom: s(14),
    },
    subtitle: {
      fontSize: fs(14.5),
      lineHeight: fs(21),
      color: COLORS.muted,
    },
    errorBanner: {
      backgroundColor: COLORS.dangerBg,
      borderWidth: 1,
      borderColor: COLORS.dangerBorder,
      borderRadius: s(12),
      padding: s(16),
      marginBottom: s(20),
    },
    errorText: {
      color: COLORS.danger,
      textAlign: "center",
      fontSize: fs(13),
      fontWeight: "500",
    },
    successBanner: {
      backgroundColor: COLORS.successBg,
      borderWidth: 1,
      borderColor: COLORS.successBorder,
      borderRadius: s(12),
      padding: s(16),
      marginBottom: s(20),
    },
    successText: {
      color: COLORS.success,
      textAlign: "center",
      fontSize: fs(13),
      fontWeight: "500",
    },
    field: {
      marginBottom: s(20),
    },
    label: {
      fontSize: fs(13.5),
      fontWeight: "600",
      color: COLORS.label,
      marginBottom: s(8),
    },
    input: {
      backgroundColor: COLORS.card,
      borderWidth: 0,
      borderRadius: s(14),
      paddingHorizontal: s(16),
      paddingVertical: s(15),
      fontSize: fs(15.5),
      color: COLORS.text,
    },
    fieldError: {
      color: COLORS.danger,
      fontSize: fs(13),
      marginTop: s(4),
    },
    submitBtn: {
      backgroundColor: COLORS.btnBg,
      paddingVertical: s(17),
      borderRadius: s(16),
      alignItems: "center",
      justifyContent: "center",
    },
    submitBtnDisabled: {
      opacity: 0.7,
    },
    submitText: {
      color: COLORS.white,
      fontWeight: "700",
      fontSize: fs(16),
    },
    footerRow: {
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
      marginTop: "auto",
      paddingTop: s(32),
    },
    footerText: {
      color: COLORS.muted,
      fontSize: fs(14),
    },
    footerLink: {
      color: COLORS.text,
      fontSize: fs(14),
      fontWeight: "700",
      textDecorationLine: "underline",
    },
  });
}