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
import { removeStoredToken } from "@/lib/auth-client";
import {
  signUpSchema,
  normalizePhoneNumber,
  type SignUpFormData,
} from "@/utils/validation";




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
  const fs = (size: number) =>
    Math.round(size * scale * Math.min(fontScale, 1.2));

  return { s, fs, isTablet: shortestSide >= 600 };
}

export default function SignUp() {
  const router = useRouter();
  const { signUp, refetchSession } = useAuth();
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const { s, fs, isTablet } = useScale();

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
        setGlobalError(
          res.error.message || "Failed to create account. Please try again.",
        );
        return;
      }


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
            <View style={styles.topBar}>
              <TouchableOpacity
                style={styles.backBtn}
                onPress={() => router.back()}
                activeOpacity={0.7}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Ionicons name="arrow-back" size={fs(18)} color={COLORS.text} />
              </TouchableOpacity>

            <TouchableOpacity
  onPress={() => router.push("/(auth)/login" as any)}   // was router.replace
  activeOpacity={0.7}
>
  <Text style={styles.topSignIn}>Sign in</Text>
</TouchableOpacity>
            </View>

            <View style={styles.header}>
              <Text style={styles.eyebrow}>Join EcoChain</Text>
              <Text style={styles.headline}>
                Start turning{"\n"}waste into worth.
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
                    placeholder="e.g. Juan Dela Cruz"
                    placeholderTextColor={COLORS.placeholder}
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
                    placeholderTextColor={COLORS.placeholder}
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
                      placeholder="At least 8 characters"
                      placeholderTextColor={COLORS.placeholder}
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
                      placeholderTextColor={COLORS.placeholder}
                      secureTextEntry={!showConfirmPassword}
                      onBlur={onBlur}
                      onChangeText={onChange}
                      value={value}
                    />
                  )}
                />
                <TouchableOpacity
                  style={styles.eyeBtn}
                  onPress={() => setShowConfirmPassword((v) => !v)}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Ionicons
                    name={showConfirmPassword ? "eye-off-outline" : "eye-outline"}
                    size={fs(19)}
                    color={COLORS.muted}
                  />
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
                <Text style={styles.signUpText}>Create account</Text>
              )}
            </TouchableOpacity>

            <Text style={styles.legalText}>
              By continuing you agree to our Terms and Privacy Policy.
            </Text>

            <View style={styles.footerRow}>
  <Text style={styles.footerText}>Already a member? </Text>
  <TouchableOpacity
    onPress={() => router.push("/(auth)/login" as any)}   // was router.replace
  >
    <Text style={styles.footerLink}>Sign in</Text>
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
    topSignIn: {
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
    signUpBtn: {
      backgroundColor: COLORS.btnBg,
      paddingVertical: s(17),
      borderRadius: s(16),
      alignItems: "center",
      justifyContent: "center",
      marginTop: s(8),
    },
    signUpBtnDisabled: {
      opacity: 0.7,
    },
    signUpText: {
      color: COLORS.white,
      fontWeight: "700",
      fontSize: fs(16),
    },
    legalText: {
      fontSize: fs(12),
      color: COLORS.muted,
      textAlign: "center",
      marginTop: s(14),
      lineHeight: fs(17),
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