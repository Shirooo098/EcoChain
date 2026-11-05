import React, { useState } from "react";
import { Text, TextInput, TouchableOpacity, Alert, KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { authClient } from "@/lib/auth-client";
import { normalizePhoneNumber } from "@/utils/validation";

export default function ForgotPassword() {
  const router = useRouter();
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    const phoneNumber = normalizePhoneNumber(phone);

    if (!/^\+639\d{9}$/.test(phoneNumber))
      return Alert.alert(
        "Invalid phone",
        "Enter a valid Philippine mobile number.",
      );
    setBusy(true);

    try {
      const result = await (authClient as any).phoneNumber.requestPasswordReset(
        { phoneNumber },
      );

      if (result?.error) throw new Error(result.error.message);
      router.push({
        pathname: "/(auth)/reset-password" as any,
        params: { phoneNumber },
      });
    } catch (error: any) {
      Alert.alert(
        "Unable to request recovery",
        error?.message ?? "Try again later.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === "ios" ? "padding" : undefined} keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}>
        <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: "center", paddingHorizontal: 24, paddingVertical: 24 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
      <Text className="text-3xl font-bold text-primary mb-2">
        Phone recovery
      </Text>
      <Text className="text-gray-600 mb-6">
        We’ll send a code if this phone is eligible for recovery.
      </Text>
      <TextInput
        className="bg-white border border-gray-300 rounded-xl p-4 mb-5"
        placeholder="09171234567"
        keyboardType="phone-pad"
        secureTextEntry
        value={phone}
        onChangeText={setPhone}
      />
      <TouchableOpacity
        className="bg-primary p-4 rounded-xl items-center"
        onPress={submit}
        disabled={busy}
      >
        <Text className="text-white font-bold">
          {busy ? "Sending…" : "Send recovery code"}
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        className="items-center mt-6"
        onPress={() => router.replace("/(auth)/login" as any)}
      >
        <Text className="text-primary font-bold">Back to login</Text>
      </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
