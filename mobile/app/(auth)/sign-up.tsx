import React, { useRef, useState } from "react";
import { View, Text, TextInput, TouchableOpacity, Alert, KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { authClient } from "@/lib/auth-client";
import {
  normalizePhoneNumber,
  registrationStartSchema,
  otpSchema,
} from "@/utils/validation";
import { setStoredToken } from "@/lib/token-store";
import { useAuth } from "@/hooks/use-auth";
import RegistrationProgress from "@/components/registration-progress";

export default function SignUp() {
  const router = useRouter();
  const { continueRegistration, phoneNumber: expectedPhone } = useLocalSearchParams<{ continueRegistration?: string; phoneNumber?: string }>();
  const { refetchSession } = useAuth();
  const [phone, setPhone] = useState(expectedPhone ?? "");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [verifiedPhone, setVerifiedPhone] = useState("");
  const [digits, setDigits] = useState<string[]>(Array(6).fill(""));
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const inputs = useRef<(TextInput | null)[]>([]);
  const submit = async () => {
    const phoneNumber = normalizePhoneNumber(phone);
    const input = registrationStartSchema.safeParse({ phoneNumber });
    if (!input.success) {
      return Alert.alert(
        "Invalid phone",
        "Enter a valid Philippine mobile number.",
      );
    }
    if (continueRegistration === "1" && expectedPhone && phoneNumber !== normalizePhoneNumber(expectedPhone)) {
      return Alert.alert("Use the same phone", "Continue registration with the phone number you verified before.");
    }
    setBusy(true);
    try {
      const result = await authClient.phoneNumber.sendOtp({
        phoneNumber,
        fetchOptions: { headers: {
          "X-EcoChain-Flow": "registration",
          ...(continueRegistration === "1" ? { "X-EcoChain-Continue-Registration": "1" } : {}),
        } },
      });
      if (result?.error) throw new Error(result.error.message);
      setVerifiedPhone(phoneNumber);
      setSent(true);
    } catch (error: any) {
      Alert.alert("Unable to send code", error?.message ?? "Try again later.");
    } finally {
      setBusy(false);
    }
  };
  const verify = async () => {
    const code = digits.join("");
    if (!otpSchema.safeParse(code).success) return;
    setBusy(true);
    try {
      const result = await authClient.phoneNumber.verify({
        phoneNumber: verifiedPhone,
        code,
        disableSession: false,
        fetchOptions: { headers: {
          "X-EcoChain-Flow": "registration",
          ...(continueRegistration === "1" ? { "X-EcoChain-Continue-Registration": "1" } : {}),
        } },
      });
      if (result.error) throw new Error(result.error.message);
      if (result.data?.token) await setStoredToken(result.data.token);
      await refetchSession();
      router.replace("/(auth)/register" as any);
    } catch (error: unknown) {
      Alert.alert(
        "Verification failed",
        error instanceof Error ? error.message : "Incorrect or expired code.",
      );
    } finally {
      setBusy(false);
    }
  };
  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === "ios" ? "padding" : undefined} keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}>
        <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: "center", paddingHorizontal: 24, paddingVertical: 24 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
      <RegistrationProgress step={1} />
      <Text className="text-3xl font-bold text-primary mb-2">
        {continueRegistration === "1" ? "Continue registration" : "Create account"}
      </Text>
      <Text className="text-gray-600 mb-6">
        Verify your phone first. You will finish your profile next.
      </Text>
      <TextInput
        className="bg-white border border-gray-300 rounded-xl p-4 mb-4"
        placeholder="09171234567"
        keyboardType="phone-pad"
        value={phone}
        onChangeText={setPhone}
        editable={!sent && !(continueRegistration === "1" && !!expectedPhone)}
      />
      {sent ? (
        <>
          <Text className="text-gray-600 mb-4">Enter the six-digit code sent to {verifiedPhone}.</Text>
          <View className="flex-row justify-between mb-5">
            {digits.map((digit, index) => (
              <TextInput
                key={index}
                ref={(input) => { inputs.current[index] = input; }}
                className={`h-14 w-12 rounded-xl border bg-white text-center text-2xl font-bold ${focusedIndex === index ? "border-primary" : "border-gray-300"}`}
                keyboardType="number-pad"
                inputMode="numeric"
                accessibilityLabel={`Verification code digit ${index + 1} of 6`}
                textContentType={index === 0 ? "oneTimeCode" : "none"}
                value={digit}
                onFocus={() => setFocusedIndex(index)}
                onBlur={() => setFocusedIndex(-1)}
                onKeyPress={({ nativeEvent }) => {
                  if (nativeEvent.key === "Backspace" && !digits[index] && index > 0) {
                    const next = [...digits]; next[index - 1] = ""; setDigits(next); inputs.current[index - 1]?.focus();
                  }
                }}
                onChangeText={(value) => {
                  const values = value.replace(/\D/g, "");
                  const next = [...digits];
                  if (!values) next[index] = "";
                  values.slice(0, 6 - index).split("").forEach((item, offset) => { next[index + offset] = item; });
                  setDigits(next); inputs.current[Math.min(index + values.length, 5)]?.focus();
                }}
              />
            ))}
          </View>
          <TouchableOpacity className="bg-primary p-4 rounded-xl items-center" style={{ minHeight: 48, minWidth: 48 }} accessibilityRole="button" accessibilityLabel={busy ? "Checking" : "Verify phone"} accessibilityState={{ busy, disabled: busy }} onPress={verify} disabled={busy}>
            <Text className="text-white font-bold">{busy ? "Checking…" : "Verify"}</Text>
          </TouchableOpacity>
        </>
      ) : (
        <TouchableOpacity className="bg-primary p-4 rounded-xl items-center" style={{ minHeight: 48, minWidth: 48 }} accessibilityRole="button" accessibilityLabel={busy ? "Sending" : "Send verification code"} accessibilityState={{ busy, disabled: busy }} onPress={submit} disabled={busy}>
          <Text className="text-white font-bold">{busy ? "Sending…" : "Send verification code"}</Text>
        </TouchableOpacity>
      )}
      <TouchableOpacity
        className="items-center mt-6"
        style={{ minHeight: 48, minWidth: 48 }}
        accessibilityRole="button"
        accessibilityLabel="Use login instead"
        onPress={() => router.replace("/(auth)/login" as any)}
      >
        <Text className="text-primary font-bold">Use login instead</Text>
      </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
