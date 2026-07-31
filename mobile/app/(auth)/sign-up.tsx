import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, ScrollView, KeyboardAvoidingView, Platform } from "react-native";
import { useRouter } from "expo-router";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuth } from "@/hooks/use-auth";
import { setStoredToken } from "@/lib/auth-client";
import { signUpSchema, normalizePhoneNumber, type SignUpFormData } from "@/utils/validation";

export default function SignUp() {
  const router = useRouter();
  const { signUp, refetchSession } = useAuth();
  const [globalError, setGlobalError] = useState<string | null>(null);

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
        setGlobalError(res.error.message || "Failed to create account. Please try again.");
        return;
      }

      const resData = (res as any)?.data;
      if (resData?.token) {
        await setStoredToken(resData.token);
      } else if (resData?.session?.token) {
        await setStoredToken(resData.session.token);
      }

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
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: "center" }} className="px-6 py-12">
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
