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
import { useAuth } from "@/hooks/use-auth";
import { useAuthTransition } from "@/context/auth-transition-context";
import { loginSchema, type LoginFormData } from "@/utils/validation";

const COLORS = {
  bg: "#FFFFFF",
  card: "#F7F8F6",
  headline: "#1C2B22",
  accentGreen: "#4B7A57",
  label: "#37423B",
  text: "#1C2B22",
  placeholder: "#A39F94",
  muted: "#9A9A93",
  border: "#E3DFD3",
  btnBg: "#6EA4D7",
  white: "#FFFFFF",
  danger: "#B3423A",
  dangerBg: "#F6E7E4",
  dangerBorder: "#E7C9C3",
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

  return { s, fs, width, height, isTablet: shortestSide >= 600 };
}

const isRoleAccessError = (error?: any, message?: string): boolean => {
  const text = (message || error?.message || "").toLowerCase();
  const status = error?.status;
  return (
    status === 403 ||
    text.includes("role") ||
    text.includes("moderator") ||
    text.includes("admin") ||
    text.includes("forbidden")
  );
};

export default function Login() {
  const router = useRouter();
  const { signIn, refetchSession, signOut } = useAuth();
  const { goBackToWelcome } = useAuthTransition();
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const { s, fs, isTablet } = useScale();

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    setGlobalError(null);
    try {
      const res = await signIn.email({
        email: data.email,
        password: data.password,
      } as any);

      if (res?.error) {
        if (isRoleAccessError(res.error)) {
          setGlobalError("This app is for user accounts only. Moderators and admins must use the web portal.");
          return;
        }
        setGlobalError(res.error.message || "Invalid email or password");
        return;
      }

      const resData = (res as any)?.data;

      if (resData?.user && resData.user.role && resData.user.role !== "user") {
        await signOut();
        setGlobalError("This app is for user accounts only. Moderators and admins must use the web portal.");
        return;
      }

      await refetchSession();
      // Navigation is now handled entirely by AuthGate in the root layout,
      // which watches `isAuthenticated` and redirects once it's actually true.
      // Don't router.replace here — doing so races AuthGate and bounces you back to login.
    } catch (err: any) {
      const msg = err?.message || "An unexpected error occurred during login.";
      if (isRoleAccessError(err, msg)) {
        setGlobalError("This app is for user accounts only. Moderators and admins must use the web portal.");
      } else {
        setGlobalError("Invalid credentials or network failure.");
      }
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

              <TouchableOpacity
                onPress={() => router.push("/(auth)/sign-up" as any)}
                activeOpacity={0.7}
              >
                <Text style={styles.topCreateAccount}>Create account</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.header}>
              <Text style={styles.eyebrow}>Welcome back</Text>
              <Text style={styles.headline}>
                Pick up where{"\n"}you left off.
              </Text>
            </View>

            {globalError ? (
              <View style={styles.errorBanner}>
                <Text style={styles.errorText}>{globalError}</Text>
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
                  />
                )}
              />
              {errors.email && <Text style={styles.fieldError}>{errors.email.message}</Text>}
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Password</Text>
              <View style={styles.passwordRow}>
                <Controller
                  control={control}
                  name="password"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <TextInput
                      style={[styles.input, styles.passwordInput]}
                      placeholder="Enter your password"
                      placeholderTextColor={COLORS.placeholder}
                      secureTextEntry={!showPassword}
                      autoCapitalize="none"
                      autoCorrect={false}
                      textContentType="password"
                      onBlur={onBlur}
                      onChangeText={onChange}
                      value={value}
                    />
                  )}
                />
                <TouchableOpacity
                  style={styles.eyeBtn}
                  onPress={() => setShowPassword((v) => !v)}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Ionicons
                    name={showPassword ? "eye-off-outline" : "eye-outline"}
                    size={fs(19)}
                    color={COLORS.muted}
                  />
                </TouchableOpacity>
              </View>
              {errors.password && <Text style={styles.fieldError}>{errors.password.message}</Text>}
            </View>

            <TouchableOpacity
              onPress={() => router.push("/(auth)/forgot-password" as any)}
              style={styles.forgotRow}
            >
              <Text style={styles.forgotText}>Forgot password?</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.signInBtn, isSubmitting && styles.signInBtnDisabled]}
              onPress={handleSubmit(onSubmit)}
              disabled={isSubmitting}
              activeOpacity={0.85}
            >
              {isSubmitting ? (
                <ActivityIndicator color={COLORS.white} />
              ) : (
                <Text style={styles.signInText}>Sign in</Text>
              )}
            </TouchableOpacity>

            <View style={styles.footerRow}>
              <Text style={styles.footerText}>New to EcoChain? </Text>
              <TouchableOpacity onPress={() => router.push("/(auth)/sign-up" as any)}>
                <Text style={styles.footerLink}>Create an account</Text>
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
      justifyContent: "space-between",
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
    topCreateAccount: {
      fontSize: fs(15),
      fontWeight: "600",
      color: COLORS.text,
    },
    header: {
      marginBottom: s(28),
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
    field: {
      marginBottom: s(16),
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
    passwordRow: {
      position: "relative",
      justifyContent: "center",
    },
    passwordInput: {
      paddingRight: s(48),
    },
    eyeBtn: {
      position: "absolute",
      right: s(14),
    },
    fieldError: {
      color: COLORS.danger,
      fontSize: fs(13),
      marginTop: s(4),
    },
    forgotRow: {
      alignItems: "flex-end",
      marginTop: s(2),
      marginBottom: s(20),
    },
    forgotText: {
      fontSize: fs(13.5),
      fontWeight: "600",
      color: COLORS.text,
    },
    signInBtn: {
      backgroundColor: COLORS.btnBg,
      paddingVertical: s(17),
      borderRadius: s(16),
      alignItems: "center",
      justifyContent: "center",
    },
    signInBtnDisabled: {
      opacity: 0.7,
    },
    signInText: {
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