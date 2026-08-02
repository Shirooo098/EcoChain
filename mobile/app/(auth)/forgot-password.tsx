import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { authClient } from "@/lib/auth-client";
import { forgotPasswordSchema, type ForgotPasswordFormData } from "@/utils/validation";

export default function ForgotPassword() {
  const router = useRouter();
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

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

  return (
    <View className="flex-1 justify-center px-6 bg-gray-50">
      <View className="items-center mb-8">
        <View className="bg-primary h-3 w-16 rounded-full mb-3" />
        <Text className="text-3xl font-bold text-primary mb-1">Reset Password</Text>
        <Text className="text-base text-gray-600 text-center px-4">
          Enter your email address and we will send you instructions to reset your password.
        </Text>
      </View>

      {globalError ? (
        <View className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
          <Text className="text-red-600 text-center text-sm font-medium">{globalError}</Text>
        </View>
      ) : null}

      {successMessage ? (
        <View className="bg-green-50 border border-green-200 rounded-xl p-4 mb-6">
          <Text className="text-green-700 text-center text-sm font-medium">{successMessage}</Text>
        </View>
      ) : null}

      <View className="mb-6">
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
              editable={!isSubmitting}
            />
          )}
        />
        {errors.email && <Text className="text-red-500 text-sm mt-1">{errors.email.message}</Text>}
      </View>

      <TouchableOpacity
        className="bg-primary p-4 rounded-xl items-center shadow-sm"
        onPress={handleSubmit(onSubmit)}
        disabled={isSubmitting}
      >
        {isSubmitting ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text className="text-white font-bold text-lg">Send Reset Link</Text>
        )}
      </TouchableOpacity>

      <View className="items-center mt-6">
        <TouchableOpacity onPress={() => router.replace("/(auth)/login" as any)}>
          <Text className="text-primary text-sm font-bold">Back to Sign In</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
