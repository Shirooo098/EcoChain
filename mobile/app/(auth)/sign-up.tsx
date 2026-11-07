import React, { useEffect, useRef } from "react";
import {
  ActivityIndicator,
  BackHandler,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  type TextInputInstance,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";

import RegistrationProgress from "@/components/registration-progress";
import { useAuth } from "@/hooks/use-auth";
import { useRegistrationOtp } from "@/hooks/useRegistrationOtp";

export default function SignUp() {
  const router = useRouter();

  const { continueRegistration, phoneNumber: expectedPhone } =
    useLocalSearchParams<{
      continueRegistration?: string;
      phoneNumber?: string;
    }>();

  const { refetchSession } = useAuth();
  const isContinuation = continueRegistration === "1";

  const {
    phone,
    setPhone,
    sent,
    verifiedPhone,
    digits,
    setDigits,
    focusedIndex,
    setFocusedIndex,
    busy,
    isResending,
    isVerifying,
    errorMessage,
    secondsRemaining,
    isCooldownActive,
    canResumeCode,
    sendInitialCode,
    resendCode,
    verifyCode,
    updateDigit,
    handleBack,
    startFreshRegistration,
  } = useRegistrationOtp({
    isContinuation,
    expectedPhone,
    refetchSession,
  });

  const inputs = useRef<(TextInputInstance | null)[]>([]);

  useEffect(() => {
    if (!sent) return;

    const backAction = () => {
      handleBack();

      return true;
    };

    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction,
    );

    return () => subscription.remove();
  }, [sent, handleBack]);

  const canVerify = digits.join("").length === 6;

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

            {errorMessage ? (
              <View
                className="bg-[#FEF2F2] border border-[#FECACA] rounded-xl p-3 mb-4"
                accessibilityRole="alert"
              >
                <Text className="text-[#DC2626] text-center text-sm font-medium">
                  {errorMessage}
                </Text>
              </View>
            ) : null}

            <View className="mb-5">
              <Text className="text-[#111827] text-sm font-semibold mb-2">
                Mobile number
              </Text>
              <TextInput
                className={`min-h-[52px] border rounded-xl px-4 text-base ${
                  sent
                    ? "bg-[#E5E7EB] border-[#D1D5DB] text-[#4B5563]"
                    : "bg-white border-[#D1D5DB] text-[#111827]"
                }`}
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
                  Enter the latest six-digit code sent to {verifiedPhone}. Codes expire after 5 minutes.
                </Text>
                <View className="flex-row gap-2 mb-4">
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
                      onChangeText={(value) => updateDigit(value, index, inputs)}
                    />
                  ))}
                </View>
                <TouchableOpacity
                  className="min-h-[48px] items-center justify-center mb-5"
                  accessibilityRole="button"
                  accessibilityLabel={
                    isResending
                      ? "Sending OTP"
                      : isCooldownActive
                        ? `Re-send OTP (${secondsRemaining}s)`
                        : "Re-send OTP"
                  }
                  accessibilityState={{ disabled: busy || isCooldownActive }}
                  onPress={resendCode}
                  disabled={busy || isCooldownActive}
                  activeOpacity={0.7}
                >
                  <Text
                    className={`text-sm ${
                      busy || isCooldownActive
                        ? "text-[#4B5563]"
                        : "text-[#4C82B4] font-semibold"
                    }`}
                  >
                    {isResending
                      ? "Sending..."
                      : isCooldownActive
                        ? `Re-send OTP (${secondsRemaining}s)`
                        : "Re-send OTP"}
                  </Text>
                </TouchableOpacity>
              </>
            ) : null}

            <TouchableOpacity
              className={`min-h-[52px] items-center justify-center rounded-xl bg-[#6EA4D7] ${
                busy || (sent ? !canVerify : isCooldownActive && !canResumeCode)
                  ? "opacity-60"
                  : ""
              }`}
              accessibilityRole="button"
              accessibilityLabel={
                sent
                  ? isVerifying
                    ? "Checking"
                    : "Verify phone"
                  : busy
                    ? "Sending"
                    : canResumeCode ? "Enter verification code" : isCooldownActive ? `Send code (${secondsRemaining}s)` : "Send verification code"
              }
              accessibilityState={{
                busy: isVerifying,
                disabled:
                  busy || (sent ? !canVerify : isCooldownActive && !canResumeCode),
              }}
              onPress={sent ? verifyCode : sendInitialCode}
              disabled={
                busy || (sent ? !canVerify : isCooldownActive && !canResumeCode)
              }
              activeOpacity={0.85}
            >
              {isVerifying || (!sent && busy) ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text className="text-white text-base font-bold">
                  {sent ? "Verify phone" : canResumeCode ? "Enter verification code" : isCooldownActive ? `Send code (${secondsRemaining}s)` : "Send verification code"}
                </Text>
              )}
            </TouchableOpacity>

            {sent ? (
              <TouchableOpacity
                className={`min-h-[48px] items-center justify-center mt-2 ${
                  busy ? "opacity-60" : ""
                }`}
                accessibilityRole="button"
                accessibilityLabel="Back to phone entry"
                accessibilityState={{ disabled: busy }}
                disabled={busy}
                onPress={handleBack}
              >
                <Text className="text-[#4C82B4] text-sm font-semibold">
                  Back to phone entry
                </Text>
              </TouchableOpacity>
            ) : null}

            {isContinuation ? (
              <TouchableOpacity
                className={`min-h-[48px] items-center justify-center mt-1 ${
                  busy ? "opacity-60" : ""
                }`}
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

            {!sent ? (
              <TouchableOpacity
                className={`min-h-[48px] items-center justify-center mt-1 ${
                  busy ? "opacity-60" : ""
                }`}
                accessibilityRole="button"
                accessibilityState={{ disabled: busy }}
                disabled={busy}
                onPress={() => router.replace("/(auth)/login" as never)}
              >
                <Text className="text-[#4C82B4] text-sm font-semibold">
                  Back to sign in
                </Text>
              </TouchableOpacity>
            ) : null}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
