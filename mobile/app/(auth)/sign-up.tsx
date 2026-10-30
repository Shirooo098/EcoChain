import React, { useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";

import RegistrationProgress from "@/components/registration-progress";
import { useAuth } from "@/hooks/use-auth";
import { authClient } from "@/lib/auth-client";
import { setStoredToken } from "@/lib/token-store";
import {
  normalizePhoneNumber,
  otpSchema,
  registrationStartSchema,
} from "@/utils/validation";

const EMPTY_CODE = () => Array<string>(6).fill("");

const authErrorMessage = (error: unknown): string | null => {
  if (typeof error === "string") return error;

  if (!error || typeof error !== "object") return null;
  const value = error as { error?: unknown; message?: unknown };

  if (typeof value.error === "string" && value.error) return value.error;

  return typeof value.message === "string" && value.message
    ? value.message
    : null;
};

export default function SignUp() {
  const router = useRouter();

  const { continueRegistration, phoneNumber: expectedPhone } =
    useLocalSearchParams<{
      continueRegistration?: string;
      phoneNumber?: string;
    }>();

  const { refetchSession } = useAuth();
  const isContinuation = continueRegistration === "1";
  const [phone, setPhone] = useState(expectedPhone ?? "");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [verifiedPhone, setVerifiedPhone] = useState("");
  const [digits, setDigits] = useState<string[]>(EMPTY_CODE);
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const inputs = useRef<(TextInput | null)[]>([]);

  const startFreshRegistration = () => {
    if (busy) return;
    setPhone("");
    setSent(false);
    setVerifiedPhone("");
    setDigits(EMPTY_CODE());
    router.replace("/(auth)/sign-up?continueRegistration=0" as never);
  };

  const submit = async () => {
    const phoneNumber = normalizePhoneNumber(phone);

    if (!registrationStartSchema.safeParse({ phoneNumber }).success) {
      Alert.alert("Invalid phone", "Enter a valid Philippine mobile number.");

      return;
    }

    if (
      isContinuation &&
      expectedPhone &&
      phoneNumber !== normalizePhoneNumber(expectedPhone)
    ) {
      Alert.alert(
        "Use the same phone",
        "Resume registration with the phone number you verified before.",
      );

      return;
    }

    setBusy(true);

    try {
      const result = await authClient.phoneNumber.sendOtp({
        phoneNumber,
        fetchOptions: {
          headers: {
            "X-EcoChain-Flow": "registration",
            ...(isContinuation
              ? { "X-EcoChain-Continue-Registration": "1" }
              : {}),
          },
        },
      });

      if (result?.error) {
        throw new Error(
          authErrorMessage(result.error) ?? "Unable to send verification code.",
        );
      }

      setVerifiedPhone(phoneNumber);
      setSent(true);
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Please try again later.";

      if (isContinuation && message.includes("continuation is unavailable")) {
        Alert.alert(
          "No unfinished registration",
          "We couldn't find an incomplete account for that phone number.",
          [
            { text: "Try another number", style: "cancel" },
            { text: "Start new account", onPress: startFreshRegistration },
          ],
        );
      } else {
        Alert.alert("Unable to send code", message);
      }
    } finally {
      setBusy(false);
    }
  };

  const verify = async () => {
    const code = digits.join("");

    if (!otpSchema.safeParse(code).success) {
      Alert.alert("Enter the code", "Enter all six digits to continue.");

      return;
    }

    setBusy(true);

    try {
      const result = await authClient.phoneNumber.verify({
        phoneNumber: verifiedPhone,
        code,
        disableSession: false,
        fetchOptions: {
          headers: {
            "X-EcoChain-Flow": "registration",
            ...(isContinuation
              ? { "X-EcoChain-Continue-Registration": "1" }
              : {}),
          },
        },
      });

      if (result.error) {
        throw new Error(
          authErrorMessage(result.error) ?? "Unable to verify the code.",
        );
      }

      if (result.data?.token) await setStoredToken(result.data.token);
      await refetchSession();
      router.replace("/(auth)/register" as never);
    } catch (error: unknown) {
      Alert.alert(
        "Verification failed",
        error instanceof Error ? error.message : "Incorrect or expired code.",
      );
    } finally {
      setBusy(false);
    }
  };

  const updateDigit = (value: string, index: number) => {
    const values = value.replace(/\D/g, "");
    const next = [...digits];

    if (!values) next[index] = "";
    values
      .slice(0, 6 - index)
      .split("")
      .forEach((item, offset) => {
        next[index + offset] = item;
      });
    setDigits(next);

    if (values) inputs.current[Math.min(index + values.length, 5)]?.focus();
  };

  return (
    <SafeAreaView className="flex-1 bg-[#F9FAFB]" edges={["top", "bottom"]}>
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          className="flex-1"
          contentContainerClassName="flex-grow justify-center px-6 py-8"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View className="w-full max-w-[480px] self-center">
            <RegistrationProgress step={1} />
            <Text className="text-[#111827] text-[30px] font-bold mt-7">
              {isContinuation ? "Resume registration" : "Create your account"}
            </Text>
            <Text className="text-[#4B5563] text-base leading-6 mt-2 mb-7">
              {isContinuation
                ? "Enter the phone number used for your unfinished registration."
                : "Verify your phone first, then complete your account details."}
            </Text>

            <View className="mb-5">
              <Text className="text-[#111827] text-sm font-semibold mb-2">Mobile number</Text>
              <TextInput
                className={`min-h-[52px] border rounded-xl px-4 text-base ${sent ? "bg-[#E5E7EB] border-[#D1D5DB] text-[#4B5563]" : "bg-white border-[#D1D5DB] text-[#111827]"}`}
                placeholder="0917 123 4567"
                placeholderTextColor="#6B7280"
                keyboardType="phone-pad"
                textContentType="telephoneNumber"
                autoComplete="tel"
                value={phone}
                onChangeText={setPhone}
                editable={!sent && !(isContinuation && Boolean(expectedPhone))}
                accessibilityLabel="Mobile number"
              />
            </View>

            {sent ? (
              <>
                <Text className="text-[#4B5563] text-sm leading-5 mb-3.5">
                  Enter the six-digit code sent to {verifiedPhone}.
                </Text>
                <View className="flex-row gap-2 mb-6">
                  {digits.map((digit, index) => (
                    <TextInput
                      key={index}
                      ref={(input) => {
                        inputs.current[index] = input;
                      }}
                      className={`flex-1 min-w-[40px] max-w-[58px] h-14 rounded-xl bg-white text-[#111827] text-center text-[22px] font-bold ${
                        focusedIndex === index
                          ? "border-2 border-[#6EA4D7]"
                          : "border border-[#D1D5DB]"
                      }`}
                      keyboardType="number-pad"
                      inputMode="numeric"
                      accessibilityLabel={`Verification code digit ${index + 1} of 6`}
                      textContentType={index === 0 ? "oneTimeCode" : "none"}
                      value={digit}
                      onFocus={() => setFocusedIndex(index)}
                      onBlur={() => setFocusedIndex(-1)}
                      onKeyPress={({ nativeEvent }) => {
                        if (
                          nativeEvent.key === "Backspace" &&
                          !digits[index] &&
                          index > 0
                        ) {
                          const next = [...digits];
                          next[index - 1] = "";
                          setDigits(next);
                          inputs.current[index - 1]?.focus();
                        }
                      }}
                      onChangeText={(value) => updateDigit(value, index)}
                    />
                  ))}
                </View>
              </>
            ) : null}

            <TouchableOpacity
              className={`min-h-[52px] items-center justify-center rounded-xl bg-[#6EA4D7] ${busy ? "opacity-60" : ""}`}
              accessibilityRole="button"
              accessibilityLabel={
                sent
                  ? busy
                    ? "Checking"
                    : "Verify phone"
                  : busy
                    ? "Sending"
                    : "Send verification code"
              }
              accessibilityState={{ busy, disabled: busy }}
              onPress={sent ? verify : submit}
              disabled={busy}
              activeOpacity={0.85}
            >
              {busy ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text className="text-white text-base font-bold">
                  {sent ? "Verify phone" : "Send verification code"}
                </Text>
              )}
            </TouchableOpacity>

            {isContinuation ? (
              <TouchableOpacity
                className={`min-h-[48px] items-center justify-center mt-1 ${busy ? "opacity-60" : ""}`}
                accessibilityRole="button"
                accessibilityState={{ disabled: busy }}
                disabled={busy}
                onPress={startFreshRegistration}
              >
                <Text className="text-[#4C82B4] text-sm font-semibold">
                  Start a new account instead
                </Text>
              </TouchableOpacity>
            ) : null}
            <TouchableOpacity
              className={`min-h-[48px] items-center justify-center mt-1 ${busy ? "opacity-60" : ""}`}
              accessibilityRole="button"
              accessibilityState={{ disabled: busy }}
              disabled={busy}
              onPress={() => router.replace("/(auth)/login" as never)}
            >
              <Text className="text-[#4C82B4] text-sm font-semibold">Back to sign in</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
