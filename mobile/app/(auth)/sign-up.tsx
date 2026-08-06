import React, { useState } from "react";
<<<<<<< HEAD
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, ScrollView, KeyboardAvoidingView, Platform } from "react-native";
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
import { signUpSchema, normalizePhoneNumber, type SignUpFormData } from "@/utils/validation";
=======
import { removeStoredToken } from "@/lib/auth-client";
import {
  signUpSchema,
  normalizePhoneNumber,
  type SignUpFormData,
} from "@/utils/validation";

// ---- Theme --------------------------------------------------------------
// Keep this identical to login.tsx so both screens share one brand color.
// If you also use NativeWind className="bg-primary" elsewhere, update
// `primary` in tailwind.config.js to the same hex to stay in sync.
const COLORS = {
  primary: "#6EA4D7",
  primaryDark: "#4C82B4",
  text: "#111827",
  textMuted: "#4B5563",
   placeholder: "#9CA3AF",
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
// far on small phones. Identical to the helper in login.tsx.
const BASE_WIDTH = 375;

function useScale() {
  const { width, height, fontScale } = useWindowDimensions();
  const shortestSide = Math.min(width, height);
  const rawScale = shortestSide / BASE_WIDTH;
  const scale = Math.min(Math.max(rawScale, 0.85), 1.35); // clamp 0.85x–1.35x

  const s = (size: number) => Math.round(size * scale);
  const fs = (size: number) =>
    Math.round(size * scale * Math.min(fontScale, 1.2));

  return { s, fs, isTablet: shortestSide >= 600 };
}
>>>>>>> origin/feature/mobile

export default function SignUp() {
  const router = useRouter();
  const { signUp, refetchSession } = useAuth();
  const [globalError, setGlobalError] = useState<string | null>(null);
<<<<<<< HEAD
=======
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const { s, fs, isTablet } = useScale();
>>>>>>> origin/feature/mobile

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignUpFormData>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      name: "",
      email: "",
      phoneNumber: "",
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit = async (data: SignUpFormData) => {
    setGlobalError(null);
    try {
      const normalizedPhone = normalizePhoneNumber(data.phoneNumber);
      const res = await signUp.email({
        email: data.email,
        password: data.password,
        name: data.name,
        phoneNumber: normalizedPhone,
      } as any);

      if (res?.error) {
<<<<<<< HEAD
        setGlobalError(res.error.message || "Failed to create account. Please try again.");
=======
        setGlobalError(
          res.error.message || "Failed to create account. Please try again.",
        );
>>>>>>> origin/feature/mobile
        return;
      }

      const resData = (res as any)?.data;
<<<<<<< HEAD
      await storeTokenFromResult(resData);

      await refetchSession();
      router.replace("/(tabs)/home" as any);
    } catch (err: any) {
      setGlobalError(err?.message || "An unexpected error occurred during sign up.");
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1 bg-gray-50"
    >
      <ScrollView contentContainerClassName="flex-grow justify-center" className="px-6 py-12">
        <View className="items-center mb-8">
          <View className="bg-primary h-3 w-16 rounded-full mb-3" />
          <Text className="text-3xl font-bold text-primary mb-1">Create Account</Text>
          <Text className="text-base text-gray-600">Join EcoChain Recycling System</Text>
        </View>

        {globalError ? (
          <View className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
            <Text className="text-red-600 text-center text-sm font-medium">{globalError}</Text>
          </View>
        ) : null}

        <View className="mb-4">
          <Text className="text-sm font-medium text-gray-700 mb-2">Full Name</Text>
          <Controller
            control={control}
            name="name"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                className="bg-white border border-gray-300 rounded-xl p-4 text-gray-900 text-base"
                placeholder="Enter your name"
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
              />
            )}
          />
          {errors.name && <Text className="text-red-500 text-sm mt-1">{errors.name.message}</Text>}
        </View>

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

        <View className="mb-4">
          <Text className="text-sm font-medium text-gray-700 mb-2">Phone Number</Text>
          <Controller
            control={control}
            name="phoneNumber"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                className="bg-white border border-gray-300 rounded-xl p-4 text-gray-900 text-base"
                placeholder="e.g. 09171234567"
                keyboardType="phone-pad"
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
              />
            )}
          />
          {errors.phoneNumber && <Text className="text-red-500 text-sm mt-1">{errors.phoneNumber.message}</Text>}
        </View>

        <View className="mb-4">
          <Text className="text-sm font-medium text-gray-700 mb-2">Password</Text>
          <Controller
            control={control}
            name="password"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                className="bg-white border border-gray-300 rounded-xl p-4 text-gray-900 text-base"
                placeholder="Create a password (min 8 chars)"
                secureTextEntry
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
              />
            )}
          />
          {errors.password && <Text className="text-red-500 text-sm mt-1">{errors.password.message}</Text>}
        </View>

        <View className="mb-6">
          <Text className="text-sm font-medium text-gray-700 mb-2">Confirm Password</Text>
          <Controller
            control={control}
            name="confirmPassword"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                className="bg-white border border-gray-300 rounded-xl p-4 text-gray-900 text-base"
                placeholder="Re-enter your password"
                secureTextEntry
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
              />
            )}
          />
          {errors.confirmPassword && <Text className="text-red-500 text-sm mt-1">{errors.confirmPassword.message}</Text>}
        </View>

        <TouchableOpacity
          className="bg-primary p-4 rounded-xl items-center shadow-sm"
          onPress={handleSubmit(onSubmit)}
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text className="text-white font-bold text-lg">Sign Up</Text>
          )}
        </TouchableOpacity>

        <View className="flex-row justify-center items-center mt-6">
          <Text className="text-gray-600 text-sm mr-1">Already have an account?</Text>
          <TouchableOpacity onPress={() => router.replace("/(auth)/login" as any)}>
            <Text className="text-primary text-sm font-bold">Sign in</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
=======
await removeStoredToken();
      await refetchSession();
      router.replace("/(auth)/login" as any);
    } catch (err: any) {
      // TEMPORARY DEBUG LOG — remove once signup works
      console.log(
        "RAW SIGNUP ERROR:",
        JSON.stringify(err, Object.getOwnPropertyNames(err)),
      );
      setGlobalError(
        err?.message || "An unexpected error occurred during sign up.",
      );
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
            <View style={styles.header}>
              <View style={styles.brandBar} />
              <Text style={styles.brandTitle}>Create account</Text>
              <Text style={styles.brandSubtitle}>
                Join EcoChain Recycling System
              </Text>
            </View>

            {globalError ? (
              <View style={styles.errorBanner}>
                <Text style={styles.errorText}>{globalError}</Text>
              </View>
            ) : null}

            <View style={styles.field}>
              <Text style={styles.label}>Full name</Text>
              <Controller
                control={control}
                name="name"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    style={styles.input}
                    placeholder="Enter your name"
                    placeholderTextColor={COLORS.textMuted}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    value={value}
                  />
                )}
              />
              {errors.name && (
                <Text style={styles.fieldError}>{errors.name.message}</Text>
              )}
            </View>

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
              {errors.email && (
                <Text style={styles.fieldError}>{errors.email.message}</Text>
              )}
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Phone number</Text>
              <Controller
                control={control}
                name="phoneNumber"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    style={styles.input}
                    placeholder="e.g. 09171234567"
                    placeholderTextColor={COLORS.textMuted}
                    keyboardType="phone-pad"
                    onBlur={onBlur}
                    onChangeText={onChange}
                    value={value}
                  />
                )}
              />
              {errors.phoneNumber && (
                <Text style={styles.fieldError}>
                  {errors.phoneNumber.message}
                </Text>
              )}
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
                      textContentType="newPassword"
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
                  <Text style={styles.showHideText}>
                    {showPassword ? "Hide" : "Show"}
                  </Text>
                </TouchableOpacity>
              </View>
              {errors.password && (
                <Text style={styles.fieldError}>{errors.password.message}</Text>
              )}
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Confirm password</Text>
              <View style={styles.passwordRow}>
                <Controller
                  control={control}
                  name="confirmPassword"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <TextInput
                      style={[styles.input, styles.passwordInput]}
                      placeholder="Re-enter your password"
                      placeholderTextColor={COLORS.textMuted}
                      secureTextEntry={!showConfirmPassword}
                      onBlur={onBlur}
                      onChangeText={onChange}
                      value={value}
                    />
                  )}
                />
                <TouchableOpacity
                  style={styles.showHideBtn}
                  onPress={() => setShowConfirmPassword((v) => !v)}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Text style={styles.showHideText}>
                    {showConfirmPassword ? "Hide" : "Show"}
                  </Text>
                </TouchableOpacity>
              </View>
              {errors.confirmPassword && (
                <Text style={styles.fieldError}>
                  {errors.confirmPassword.message}
                </Text>
              )}
            </View>

            <TouchableOpacity
              style={[
                styles.signUpBtn,
                isSubmitting && styles.signUpBtnDisabled,
              ]}
              onPress={handleSubmit(onSubmit)}
              disabled={isSubmitting}
              activeOpacity={0.85}
            >
              {isSubmitting ? (
                <ActivityIndicator color={COLORS.white} />
              ) : (
                <Text style={styles.signUpText}>Sign up</Text>
              )}
            </TouchableOpacity>

            <View style={styles.footerRow}>
              <Text style={styles.footerText}>Already have an account?</Text>
              <TouchableOpacity
                onPress={() => router.replace("/(auth)/login" as any)}
              >
                <Text style={styles.footerLink}> Sign in</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function createStyles(
  s: (n: number) => number,
  fs: (n: number) => number,
  isTablet: boolean,
) {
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
      marginBottom: s(28),
    },
    brandBar: {
      backgroundColor: COLORS.primary,
      height: s(12),
      width: s(64),
      borderRadius: s(6),
      marginBottom: s(12),
    },
    brandTitle: {
      fontSize: fs(28),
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
    signUpBtn: {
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
    signUpBtnDisabled: {
      opacity: 0.7,
    },
    signUpText: {
      color: COLORS.white,
      fontWeight: "700",
      fontSize: fs(17),
    },
    footerRow: {
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
      marginTop: s(24),
    },
    footerText: {
      color: COLORS.textMuted,
      fontSize: fs(13.5),
    },
    footerLink: {
      color: COLORS.primary,
      fontSize: fs(13.5),
      fontWeight: "700",
    },
  });
}
>>>>>>> origin/feature/mobile
