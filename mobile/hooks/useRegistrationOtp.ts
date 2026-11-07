import { useCallback, useEffect, useRef, useState } from "react";
import { Alert } from "react-native";
import { useRouter } from "expo-router";
import { authClient } from "@/lib/auth-client";
import { setStoredToken } from "@/lib/token-store";
import {
  normalizePhoneNumber,
  otpSchema,
  registrationStartSchema,
} from "@/utils/validation";

export const EMPTY_CODE = () => Array<string>(6).fill("");

export interface UseRegistrationOtpOptions {
  isContinuation: boolean;
  expectedPhone?: string;
  refetchSession: () => Promise<unknown>;
}

interface RetryErrorShape {
  message?: unknown;
  error?: unknown;
  retryAfterSeconds?: unknown;
  retryAfterMinutes?: unknown;
}

export function parseRetryTiming(error: unknown): {
  message: string;
  retrySeconds?: number;
} {
  if (!error || typeof error !== "object") {
    return { message: typeof error === "string" ? error : "An error occurred." };
  }
  const err = error as RetryErrorShape;
  const rawMsg =
    typeof err.message === "string" && err.message
      ? err.message
      : typeof err.error === "string" && err.error
        ? err.error
        : "Unable to complete request.";

  let retrySeconds: number | undefined;
  if (
    typeof err.retryAfterSeconds === "number" &&
    Number.isFinite(err.retryAfterSeconds) &&
    err.retryAfterSeconds > 0
  ) {
    retrySeconds = Math.ceil(err.retryAfterSeconds);
  } else if (
    typeof err.retryAfterMinutes === "number" &&
    Number.isFinite(err.retryAfterMinutes) &&
    err.retryAfterMinutes > 0
  ) {
    retrySeconds = Math.ceil(err.retryAfterMinutes * 60);
  }

  return { message: rawMsg, retrySeconds };
}

export function useRegistrationOtp({
  isContinuation,
  expectedPhone,
  refetchSession,
}: UseRegistrationOtpOptions) {
  const router = useRouter();
  const [phone, setPhone] = useState(expectedPhone ?? "");
  const [sent, setSent] = useState(false);
  const [verifiedPhone, setVerifiedPhone] = useState("");
  const [digits, setDigits] = useState<string[]>(EMPTY_CODE);
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const [isSending, setIsSending] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Synchronous lock prevents same-tick double requests
  const inFlightRef = useRef(false);

  // Timestamp deadline in milliseconds to prevent timer drift
  const [deadline, setDeadline] = useState<number>(0);
  const [now, setNow] = useState<number>(Date.now);

  const startCooldown = useCallback((seconds: number) => {
    if (seconds <= 0) {
      setDeadline(0);
      setNow(Date.now());
      return;
    }
    const target = Date.now() + seconds * 1000;
    setDeadline(target);
    setNow(Date.now());
  }, []);

  useEffect(() => {
    if (!deadline || deadline <= Date.now()) return;

    const interval = setInterval(() => {
      const current = Date.now();
      setNow(current);
      if (current >= deadline) {
        clearInterval(interval);
      }
    }, 500);

    return () => clearInterval(interval);
  }, [deadline]);

  const remainingMs = deadline ? Math.max(0, deadline - now) : 0;
  const secondsRemaining = Math.ceil(remainingMs / 1000);
  const isCooldownActive = secondsRemaining > 0;
  const busy = isSending || isResending || isVerifying;

  const startFreshRegistration = useCallback(() => {
    if (inFlightRef.current || busy) return;
    setPhone("");
    setSent(false);
    setVerifiedPhone("");
    setDigits(EMPTY_CODE());
    setDeadline(0);
    setNow(Date.now());
    setErrorMessage(null);
    router.replace("/(auth)/sign-up?continueRegistration=0" as never);
  }, [busy, router]);

  // Unified OTP dispatch to simplify duplicate send paths
  const performSendOtp = async (targetPhone: string): Promise<void> => {
    const result = await authClient.phoneNumber.sendOtp({
      phoneNumber: targetPhone,
      fetchOptions: {
        headers: {
          "X-EcoChain-Flow": "registration",
          ...(isContinuation ? { "X-EcoChain-Continue-Registration": "1" } : {}),
        },
      },
    });
    if (result?.error) {
      const { message, retrySeconds } = parseRetryTiming(result.error);
      if (retrySeconds) startCooldown(retrySeconds);
      throw new Error(message);
    }
    startCooldown(30);
  };

  const sendInitialCode = async () => {
    if (inFlightRef.current || busy) return;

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

    if (Date.now() < deadline) {
      if (verifiedPhone && phoneNumber === verifiedPhone) {
        setSent(true);
      }
      return;
    }

    inFlightRef.current = true;
    setIsSending(true);
    setErrorMessage(null);
    try {
      await performSendOtp(phoneNumber);
      setDigits(EMPTY_CODE());
      setVerifiedPhone(phoneNumber);
      setSent(true);
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Please try again later.";
      setErrorMessage(message);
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
      inFlightRef.current = false;
      setIsSending(false);
    }
  };

  const resendCode = async () => {
    if (inFlightRef.current || busy || Date.now() < deadline || !verifiedPhone) return;

    inFlightRef.current = true;
    setIsResending(true);
    setErrorMessage(null);
    try {
      await performSendOtp(verifiedPhone);
      setDigits(EMPTY_CODE());
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Please try again later.";
      setErrorMessage(message);
      Alert.alert("Unable to send code", message);
    } finally {
      inFlightRef.current = false;
      setIsResending(false);
    }
  };

  const verifyCode = async () => {
    if (inFlightRef.current || busy) return;
    const code = digits.join("");
    if (!otpSchema.safeParse(code).success) {
      Alert.alert("Enter the code", "Enter all six digits to continue.");
      return;
    }

    inFlightRef.current = true;
    setIsVerifying(true);
    setErrorMessage(null);
    try {
      const result = await authClient.phoneNumber.verify({
        phoneNumber: verifiedPhone,
        code,
        disableSession: false,
        fetchOptions: {
          headers: {
            "X-EcoChain-Flow": "registration",
            ...(isContinuation ? { "X-EcoChain-Continue-Registration": "1" } : {}),
          },
        },
      });
      if (result?.error?.code === "ACCOUNT_ALREADY_COMPLETE") {
        Alert.alert("Account already exists", result.error.message, [
          {
            text: "Login",
            onPress: () => router.replace("/(auth)/login" as never),
          },
        ]);
        return;
      }
      if (result?.error) {
        throw new Error(result.error.message || "Unable to verify the code.");
      }
      if (result.data?.token) await setStoredToken(result.data.token);
      await refetchSession();
      router.replace("/(auth)/register" as never);
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Incorrect or expired code.";
      setErrorMessage(message);
      Alert.alert("Verification failed", message);
    } finally {
      inFlightRef.current = false;
      setIsVerifying(false);
    }
  };

  const updateDigit = (
    value: string,
    index: number,
    inputsRef: React.RefObject<({ focus: () => void } | null)[]>,
  ) => {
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
    if (values && inputsRef.current) {
      inputsRef.current[Math.min(index + values.length, 5)]?.focus();
    }
  };

  const handleBack = useCallback(() => {
    if (inFlightRef.current || busy) return;
    if (sent) {
      setSent(false);
    }
  }, [busy, sent]);

  return {
    phone,
    setPhone,
    sent,
    verifiedPhone,
    digits,
    setDigits,
    focusedIndex,
    setFocusedIndex,
    busy,
    isSending,
    isResending,
    isVerifying,
    errorMessage,
    secondsRemaining,
    isCooldownActive,
    canResumeCode: isCooldownActive && Boolean(verifiedPhone) && normalizePhoneNumber(phone) === verifiedPhone,
    sendInitialCode,
    resendCode,
    verifyCode,
    updateDigit,
    handleBack,
    startFreshRegistration,
  };
}
