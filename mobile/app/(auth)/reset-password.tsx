import React, { useState } from "react";
import { Text, TextInput, TouchableOpacity, Alert, KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { authClient } from "@/lib/auth-client";

export default function ResetPassword() {
  const router = useRouter();
  const { phoneNumber } = useLocalSearchParams<{ phoneNumber: string }>();
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (otp.length !== 6 || password.length < 8) return;
    setBusy(true);

    try {
      const result = await (authClient as any).phoneNumber.resetPassword({
        phoneNumber,
        otp,
        newPassword: password,
      });

      if (result?.error) throw new Error(result.error.message);
      Alert.alert("Password reset", "You can now sign in.", [
        {
          text: "Login",
          onPress: () => router.replace("/(auth)/login" as any),
        },
      ]);
    } catch (error: any) {
      Alert.alert("Reset failed", error?.message ?? "Invalid or expired code.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === "ios" ? "padding" : undefined} keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}>
        <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: "center", paddingHorizontal: 24, paddingVertical: 24 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
      <Text className="text-3xl font-bold text-primary mb-2">
        Set a new password
      </Text>
      <Text className="text-gray-600 mb-6">
        Enter the code sent to your phone.
      </Text>
      <TextInput
        className="bg-white border border-gray-300 rounded-xl p-4 mb-3 text-center"
        keyboardType="number-pad"
        secureTextEntry
        value={otp}
        onChangeText={(v) => setOtp(v.replace(/\D/g, "").slice(0, 6))}
        placeholder="000000"
      />
      <TextInput
        className="bg-white border border-gray-300 rounded-xl p-4 mb-5"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
        placeholder="New password"
      />
      <TouchableOpacity
        className="bg-primary p-4 rounded-xl items-center"
        onPress={submit}
        disabled={busy}
      >
        <Text className="text-white font-bold">
          {busy ? "Saving…" : "Reset password"}
        </Text>
      </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
