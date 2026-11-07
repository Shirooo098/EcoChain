import React, { useEffect, useRef, useState } from "react";
import { View, Text, TextInput, TouchableOpacity, Alert, KeyboardAvoidingView, Platform, ScrollView, type TextInputInstance } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { authClient } from "@/lib/auth-client";
import { setStoredToken } from "@/lib/token-store";
import { otpSchema } from "@/utils/validation";
import { useAuth } from "@/hooks/use-auth";
import RegistrationProgress from "@/components/registration-progress";

export default function VerifyRegistration() {
  const router = useRouter();

  const { phoneNumber, continueRegistration } = useLocalSearchParams<{
    phoneNumber: string;
    continueRegistration?: string;
  }>();

  const { refetchSession } = useAuth();
  const [digits, setDigits] = useState<string[]>(Array(6).fill(""));
  const [focusedIndex, setFocusedIndex] = useState(0);
  const inputs = useRef<(TextInputInstance | null)[]>([]);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setDigits(Array(6).fill("")), 60_000);

    return () => clearTimeout(timer);
  }, []);

  const verify = async () => {
    const code = digits.join("");

    if (!otpSchema.safeParse(code).success) return;
    setBusy(true);

    try {
      const result = await authClient.phoneNumber.verify({
        phoneNumber,
        code,
        disableSession: false,
        fetchOptions: { headers: {
          "X-EcoChain-Flow": "registration",
          ...(continueRegistration === "1" ? { "X-EcoChain-Continue-Registration": "1" } : {}),
        } },
      });

      if (result?.error) {
        if (
          String(result.error.code ?? "").includes("ACCOUNT_ALREADY_COMPLETE")
        )
          return Alert.alert(
            "Account already exists",
            "Use login or reset your password.",
            [
              {
                text: "Login",
                onPress: () => router.replace("/(auth)/login" as any),
              },
            ],
          );
        throw new Error(result.error.message);
      }

      const token = result.data?.token;

      if (token) await setStoredToken(token);
      await refetchSession();
      router.replace("/(auth)/register" as any);
    } catch (error: any) {
      Alert.alert(
        "Verification failed",
        error?.message ?? "Incorrect or expired code.",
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
        Verify your phone
      </Text>
      <Text className="text-gray-600 mb-6">
        Enter the six-digit code sent to {phoneNumber}.
      </Text>
      <View className="flex-row justify-between mb-5">
        {digits.map((digit, index) => (
          <TextInput
            key={index}
            ref={(input) => {
              inputs.current[index] = input;
            }}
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
                const next = [...digits];
                next[index - 1] = "";
                setDigits(next);
                inputs.current[index - 1]?.focus();
              }
            }}
            onChangeText={(value) => {
              const values = value.replace(/\D/g, "");

              if (!values) {
                const next = [...digits];
                next[index] = "";
                setDigits(next);

                return;
              }

              const next = [...digits];
              values.slice(0, 6 - index).split("").forEach((item, offset) => {
                next[index + offset] = item;
              });
              setDigits(next);
              inputs.current[Math.min(index + values.length, 5)]?.focus();
            }}
          />
        ))}
      </View>
      <TouchableOpacity
        className="bg-primary p-4 rounded-xl items-center"
        onPress={verify}
        disabled={busy}
      >
        <Text className="text-white font-bold">
          {busy ? "Checking…" : "Verify"}
        </Text>
      </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
