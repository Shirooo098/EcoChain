import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuth } from "@/hooks/use-auth";
import { setStoredToken } from "@/lib/auth-client";
import { loginSchema, type LoginFormData } from "@/utils/validation";

export default function Login() {
  const router = useRouter();
  const { signIn, refetchSession, signOut } = useAuth();
  const [globalError, setGlobalError] = useState<string | null>(null);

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
        if (res.error.status === 403 || res.error.message?.toLowerCase().includes("role") || res.error.message?.toLowerCase().includes("moderator") || res.error.message?.toLowerCase().includes("admin")) {
          setGlobalError("This app is for user accounts only. Moderators and admins must use the web portal.");
          return;
        }
        setGlobalError(res.error.message || "Invalid email or password");
        return;
      }

      const resData = (res as any)?.data;
      if (resData?.token) {
        await setStoredToken(resData.token);
      } else if (resData?.session?.token) {
        await setStoredToken(resData.session.token);
      }

      // Check role gating (ADR-0005)
      if (resData?.user && resData.user.role && resData.user.role !== "user") {
        await signOut();
        setGlobalError("This app is for user accounts only. Moderators and admins must use the web portal.");
        return;
      }

      await refetchSession();
      router.replace("/(tabs)/home" as any);
    } catch (err: any) {
      const msg = err?.message || "An unexpected error occurred during login.";
      if (msg.toLowerCase().includes("role") || msg.toLowerCase().includes("forbidden") || msg.toLowerCase().includes("moderator") || msg.toLowerCase().includes("admin") || err?.status === 403) {
        setGlobalError("This app is for user accounts only. Moderators and admins must use the web portal.");
      } else {
        setGlobalError("Invalid credentials or network failure.");
      }
    }
  };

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
}