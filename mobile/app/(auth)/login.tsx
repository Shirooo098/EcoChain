import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuth } from "@/hooks/use-auth";
import { loginSchema, type LoginFormData } from "@/utils/validation";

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
  const [showPassword, setShowPassword] = useState(false);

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
      router.replace("/(tabs)/home");
    } catch (err: any) {
      const msg = err?.message || "An unexpected error occurred during login.";

      if (isRoleAccessError(err, msg)) {
        setGlobalError("This app is for user accounts only. Moderators and admins must use the web portal.");
      } else {
        setGlobalError("Invalid credentials or network failure.");
      }
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-[#F9FAFB]" edges={["top", "bottom"]}>
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
      >
        <ScrollView
          className="flex-1"
          contentContainerClassName="flex-grow justify-center px-6 py-8"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View className="w-full max-w-[480px] self-center">
            <View className="items-center mb-8">
              <View className="bg-[#6EA4D7] h-3 w-16 rounded-md mb-3" />
              <Text className="text-[34px] font-bold text-[#6EA4D7] mb-1">EcoLekta</Text>
              <Text className="text-[15px] text-[#4B5563]">Smart Recycling System</Text>
            </View>

            {globalError ? (
              <View className="bg-[#FEF2F2] border border-[#FECACA] rounded-xl p-4 mb-6">
                <Text className="text-[#DC2626] text-center text-[13px] font-medium">{globalError}</Text>
              </View>
            ) : null}

            <View className="mb-4">
              <Text className="text-[13.5px] font-medium text-[#4B5563] mb-2">Email</Text>
              <Controller
                control={control}
                name="email"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    className="bg-white border border-[#D1D5DB] rounded-xl px-4 py-3.5 text-base text-[#111827]"
                    placeholder="Enter your email"
                    placeholderTextColor="#4B5563"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    value={value}
                  />
                )}
              />
              {errors.email && <Text className="text-[#DC2626] text-[13px] mt-1">{errors.email.message}</Text>}
            </View>

            <View className="mb-4">
              <Text className="text-[13.5px] font-medium text-[#4B5563] mb-2">Password</Text>
              <View className="relative justify-center">
                <Controller
                  control={control}
                  name="password"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <TextInput
                      className="bg-white border border-[#D1D5DB] rounded-xl px-4 py-3.5 text-base text-[#111827] pr-16"
                      placeholder="Enter your password"
                      placeholderTextColor="#4B5563"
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
                  className="absolute right-3.5 min-w-[48px] min-h-[48px] items-center justify-center"
                  accessibilityRole="button"
                  accessibilityLabel={showPassword ? "Hide password" : "Show password"}
                  onPress={() => setShowPassword((v) => !v)}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Text className="text-[13px] font-semibold text-[#4C82B4]">{showPassword ? "Hide" : "Show"}</Text>
                </TouchableOpacity>
              </View>
              {errors.password && <Text className="text-[#DC2626] text-[13px] mt-1">{errors.password.message}</Text>}
            </View>

            <TouchableOpacity
              className={`min-h-[52px] bg-[#6EA4D7] py-4 rounded-xl items-center justify-center mt-2 shadow-sm ${isSubmitting ? "opacity-70" : ""}`}
              accessibilityRole="button"
              accessibilityLabel={isSubmitting ? "Signing in" : "Sign in"}
              accessibilityState={{ busy: isSubmitting, disabled: isSubmitting }}
              onPress={() => handleSubmit(onSubmit)()}
              disabled={isSubmitting}
              activeOpacity={0.85}
            >
              {isSubmitting ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text className="text-white font-bold text-[17px]">Sign in</Text>
              )}
            </TouchableOpacity>

            <View className="flex-row justify-between items-center mt-6 px-0.5">
              <TouchableOpacity
                className="min-h-[48px] justify-center"
                onPress={() => router.push("/(auth)/forgot-password" as any)}
              >
                <Text className="text-[#6EA4D7] text-[13.5px] font-medium">Forgot password?</Text>
              </TouchableOpacity>

              <TouchableOpacity
                className="min-h-[48px] justify-center"
                onPress={() =>
                  router.push(
                    "/(auth)/sign-up?continueRegistration=0" as any,
                  )
                }
              >
                <Text className="text-[#4C82B4] text-[13.5px] font-semibold">Create account</Text>
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              className="min-h-[48px] items-center justify-center mt-2"
              accessibilityRole="button"
              accessibilityLabel="Resume an unfinished registration"
              onPress={() => router.push("/(auth)/sign-up?continueRegistration=1" as any)}
            >
              <Text className="text-[#6EA4D7] text-[13.5px] font-semibold text-center">Resume unfinished registration</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
