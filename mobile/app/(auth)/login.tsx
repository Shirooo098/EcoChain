import React, { useState } from "react";
<<<<<<< HEAD
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator } from "react-native";
=======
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
>>>>>>> origin/feature/mobile
import { useRouter } from "expo-router";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuth } from "@/hooks/use-auth";
<<<<<<< HEAD
import { storeTokenFromResult } from "@/lib/auth-client";
import { loginSchema, type LoginFormData } from "@/utils/validation";

=======
import { loginSchema, type LoginFormData } from "@/utils/validation";

// ---- Theme --------------------------------------------------------------
// Single source of truth for the brand color. If you also use NativeWind
// className="bg-primary" elsewhere, update `primary` in tailwind.config.js
// to the same hex so both stay in sync.
const COLORS = {
  primary: "#6EA4D7",
  primaryDark: "#4C82B4",
  text: "#111827",
  textMuted: "#4B5563",
  border: "#D1D5DB",
  bg: "#F9FAFB",
  card: "#FFFFFF",
  danger: "#DC2626",
  dangerBg: "#FEF2F2",
  dangerBorder: "#FECACA",
  white: "#FFFFFF",
} as const;

// ---- Responsive scaling ---------------------------------------------------
// Scales sizes relative to a 375pt-wide design baseline (standard iPhone),
// then clamps the result so things don't blow up on tablets or shrink too
// far on small phones. Works for any device width/height/font scale.
const BASE_WIDTH = 375;

function useScale() {
  const { width, height, fontScale } = useWindowDimensions();
  const shortestSide = Math.min(width, height);
  const rawScale = shortestSide / BASE_WIDTH;
  const scale = Math.min(Math.max(rawScale, 0.85), 1.35); // clamp 0.85x–1.35x

  const s = (size: number) => Math.round(size * scale);
  // Font sizes also respect the user's OS-level text-size setting, but we
  // dampen it a bit so labels don't wrap awkwardly at very large scales.
  const fs = (size: number) => Math.round(size * scale * Math.min(fontScale, 1.2));

  return { s, fs, width, height, isTablet: shortestSide >= 600 };
}

>>>>>>> origin/feature/mobile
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
  const [globalError, setGlobalError] = useState<string | null>(null);
<<<<<<< HEAD
=======
  const [showPassword, setShowPassword] = useState(false);
  const { s, fs, isTablet } = useScale();
>>>>>>> origin/feature/mobile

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

      // Handle server error response
      if (res?.error) {
        if (isRoleAccessError(res.error)) {
          setGlobalError("This app is for user accounts only. Moderators and admins must use the web portal.");
          return;
        }
        setGlobalError(res.error.message || "Invalid email or password");
        return;
      }

      const resData = (res as any)?.data;
<<<<<<< HEAD
      await storeTokenFromResult(resData);
=======
>>>>>>> origin/feature/mobile

      if (resData?.user && resData.user.role && resData.user.role !== "user") {
        await signOut();
        setGlobalError("This app is for user accounts only. Moderators and admins must use the web portal.");
        return;
      }

      await refetchSession();
<<<<<<< HEAD
      router.replace("/(tabs)/home" as any);
=======
      // Navigation is now handled entirely by AuthGate in the root layout,
      // which watches `isAuthenticated` and redirects once it's actually true.
      // Don't router.replace here — doing so races AuthGate and bounces you back to login.
>>>>>>> origin/feature/mobile
    } catch (err: any) {
      const msg = err?.message || "An unexpected error occurred during login.";
      if (isRoleAccessError(err, msg)) {
        setGlobalError("This app is for user accounts only. Moderators and admins must use the web portal.");
      } else {
        setGlobalError("Invalid credentials or network failure.");
      }
    }
  };

<<<<<<< HEAD
  return (
    <View className="flex-1 justify-center px-6 bg-gray-50">
      <View className="items-center mb-8">
        <View className="bg-primary h-3 w-16 rounded-full mb-3" />
        <Text className="text-4xl font-bold text-primary mb-1">EcoChain</Text>
        <Text className="text-base text-gray-600">Smart Recycling System</Text>
      </View>

      {globalError ? (
        <View className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
          <Text className="text-red-600 text-center text-sm font-medium">{globalError}</Text>
        </View>
      ) : null}

      <View className="mb-4">
        <Text className="text-sm font-medium text-gray-700 mb-2">Email</Text>
        <Controller
          control={control}
          name="email"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              className="bg-white border border-gray-300 rounded-xl p-4 text-gray-900 text-base"
              placeholder="Enter your email"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              onBlur={onBlur}
              onChangeText={onChange}
              value={value}
            />
          )}
        />
        {errors.email && <Text className="text-red-500 text-sm mt-1">{errors.email.message}</Text>}
      </View>

      <View className="mb-6">
        <Text className="text-sm font-medium text-gray-700 mb-2">Password</Text>
        <Controller
          control={control}
          name="password"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              className="bg-white border border-gray-300 rounded-xl p-4 text-gray-900 text-base"
              placeholder="Enter your password"
              secureTextEntry
              onBlur={onBlur}
              onChangeText={onChange}
              value={value}
            />
          )}
        />
        {errors.password && <Text className="text-red-500 text-sm mt-1">{errors.password.message}</Text>}
      </View>

      <TouchableOpacity
        className="bg-primary p-4 rounded-xl items-center shadow-sm"
        onPress={handleSubmit(onSubmit)}
        disabled={isSubmitting}
      >
        {isSubmitting ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text className="text-white font-bold text-lg">Sign In</Text>
        )}
      </TouchableOpacity>

      <View className="flex-row justify-between items-center mt-6 px-1">
        <TouchableOpacity onPress={() => router.push("/(auth)/forgot-password" as any)}>
          <Text className="text-primary text-sm font-medium">Forgot password?</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => router.push("/(auth)/sign-up" as any)}>
          <Text className="text-accent text-sm font-semibold">Create account</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
=======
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
            <View style={styles.header}>
              <View style={styles.brandBar} />
              <Text style={styles.brandTitle}>EcoChain</Text>
              <Text style={styles.brandSubtitle}>Smart Recycling System</Text>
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
                    placeholder="Enter your email"
                    placeholderTextColor={COLORS.textMuted}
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
  placeholderTextColor={COLORS.textMuted}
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
                  style={styles.showHideBtn}
                  onPress={() => setShowPassword((v) => !v)}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Text style={styles.showHideText}>{showPassword ? "Hide" : "Show"}</Text>
                </TouchableOpacity>
              </View>
              {errors.password && <Text style={styles.fieldError}>{errors.password.message}</Text>}
            </View>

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

            <View style={styles.linksRow}>
              <TouchableOpacity onPress={() => router.push("/(auth)/forgot-password" as any)}>
                <Text style={styles.linkPrimary}>Forgot password?</Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={() => router.push("/(auth)/sign-up" as any)}>
                <Text style={styles.linkAccent}>Create account</Text>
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
      justifyContent: "center",
      paddingHorizontal: s(24),
      paddingVertical: s(32),
    },
    formWrapper: {
      width: "100%",
      maxWidth: isTablet ? 480 : undefined,
      alignSelf: "center",
    },
    header: {
      alignItems: "center",
      marginBottom: s(32),
    },
    brandBar: {
      backgroundColor: COLORS.primary,
      height: s(12),
      width: s(64),
      borderRadius: s(6),
      marginBottom: s(12),
    },
    brandTitle: {
      fontSize: fs(34),
      fontWeight: "700",
      color: COLORS.primary,
      marginBottom: s(4),
    },
    brandSubtitle: {
      fontSize: fs(15),
      color: COLORS.textMuted,
    },
    errorBanner: {
      backgroundColor: COLORS.dangerBg,
      borderWidth: 1,
      borderColor: COLORS.dangerBorder,
      borderRadius: s(12),
      padding: s(16),
      marginBottom: s(24),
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
      fontWeight: "500",
      color: COLORS.textMuted,
      marginBottom: s(8),
    },
    input: {
      backgroundColor: COLORS.card,
      borderWidth: 1,
      borderColor: COLORS.border,
      borderRadius: s(12),
      paddingHorizontal: s(16),
      paddingVertical: s(14),
      fontSize: fs(16),
      color: COLORS.text,
    },
    passwordRow: {
      position: "relative",
      justifyContent: "center",
    },
    passwordInput: {
      paddingRight: s(64),
    },
    showHideBtn: {
      position: "absolute",
      right: s(14),
    },
    showHideText: {
      fontSize: fs(13),
      fontWeight: "600",
      color: COLORS.primaryDark,
    },
    fieldError: {
      color: COLORS.danger,
      fontSize: fs(13),
      marginTop: s(4),
    },
    signInBtn: {
      backgroundColor: COLORS.primary,
      paddingVertical: s(16),
      borderRadius: s(12),
      alignItems: "center",
      justifyContent: "center",
      marginTop: s(8),
      shadowColor: COLORS.primaryDark,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.15,
      shadowRadius: 4,
      elevation: 2,
    },
    signInBtnDisabled: {
      opacity: 0.7,
    },
    signInText: {
      color: COLORS.white,
      fontWeight: "700",
      fontSize: fs(17),
    },
    linksRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginTop: s(24),
      paddingHorizontal: s(2),
    },
    linkPrimary: {
      color: COLORS.primary,
      fontSize: fs(13.5),
      fontWeight: "500",
    },
    linkAccent: {
      color: COLORS.primaryDark,
      fontSize: fs(13.5),
      fontWeight: "600",
    },
  });
>>>>>>> origin/feature/mobile
}