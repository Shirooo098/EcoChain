import { useRef, useState } from "react";
import { Keypad, KioskButton, ScreenShell } from "../components/ui";
import { maskPhoneNumber, sendPhoneOtp, verifyPhoneOtp } from "../lib/auth";
import { useOtpCooldown, type OtpCooldownProps } from "../lib/use-cooldown";

interface ManualPhoneScreenProps extends OtpCooldownProps {
  onCodeSent: (
    phoneNumber: string,
    termsAccepted: boolean,
    termsVersion: string,

  ) => void;
  onCancel: () => void;
  initialPhoneNumber?: string;
  initialTermsAccepted?: boolean;
}

const MAX_DIGITS = 11;

/** Touchscreen numeric keypad for entering the phone number that receives the SMS OTP. */
export function ManualPhoneScreen({
  onCodeSent,
  onCancel,
  initialPhoneNumber,
  initialTermsAccepted,
  retryAt,
  onRetryAt,
}: ManualPhoneScreenProps) {
  const [digits, setDigits] = useState(initialPhoneNumber ?? "");
  const [busy, setBusy] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(initialTermsAccepted ?? false);
  const [error, setError] = useState<string | null>(null);

  const formatted = digits.startsWith("0")
    ? digits.replace(/(\d{4})(\d{3})(\d{0,4}).*/, "$1 $2 $3").trim()
    : digits;

  const lock = useRef(false);
  const { secondsRemaining, startCooldown } = useOtpCooldown(retryAt, onRetryAt);

  const requestOtp = async () => {
    if (lock.current || Date.now() < retryAt) return;

    if (
      digits.length !== MAX_DIGITS ||
      !digits.startsWith("09") ||
      !termsAccepted
    ) {
      setError("Enter an 11-digit mobile number starting with 09.");

      return;
    }

    lock.current = true;
    setBusy(true);
    setError(null);
    const result = await sendPhoneOtp(digits);
    lock.current = false;
    setBusy(false);

    if (result.ok && result.termsVersion) {
      startCooldown(30);
      onCodeSent(digits, termsAccepted, result.termsVersion);
    } else {
      if (result.retryAfterSeconds) startCooldown(result.retryAfterSeconds);
      setError(result.message ?? "Could not send the verification code.");
    }
  };

  return (
    <ScreenShell
      title="Enter Your Mobile Number"
      subtitle="We'll text you a 6-digit verification code."
    >
      <div className="flex min-h-24 w-full max-w-md items-center justify-center rounded-2xl bg-white px-6 py-6 text-4xl font-bold tracking-widest text-slate-800 shadow-sm">
        {formatted || (
          <span className="text-slate-300">09&middot;&middot;&middot;</span>
        )}
      </div>
      {error && <p role="alert" className="max-w-md text-center text-lg font-medium text-red-600">{error}</p>}
      <Keypad
        onDigit={(digit) =>
          setDigits((prev) => (prev.length >= MAX_DIGITS ? prev : prev + digit))
        }
        onBackspace={() => setDigits((prev) => prev.slice(0, -1))}
      />
      <button
        type="button"
        className="text-lg text-slate-700"
        onClick={() => setTermsAccepted((value) => !value)}
      >
        {termsAccepted ? "☑" : "☐"} I accept the Terms and Privacy Policy
      </button>
      <div className="flex gap-4">
        <KioskButton variant="ghost" onClick={onCancel} disabled={busy}>
          Back
        </KioskButton>
        <KioskButton
          onClick={requestOtp}
          disabled={busy || secondsRemaining > 0 || digits.length !== MAX_DIGITS || !termsAccepted}
        >
          {busy ? "Sending..." : secondsRemaining > 0 ? `Send Code (${secondsRemaining}s)` : "Send Code"}
        </KioskButton>
      </div>
    </ScreenShell>
  );
}

interface ManualOtpScreenProps extends OtpCooldownProps {
  phoneNumber: string;
  termsAccepted: boolean;
  termsVersion: string;
  onVerified: (token: string) => void;
  onCancel: () => void;

}

/** OTP entry screen; successful verification returns a scoped reservation id. */
export function ManualOtpScreen({
  phoneNumber,
  termsAccepted,
  termsVersion,
  onVerified,
  onCancel,
  retryAt,
  onRetryAt,
}: ManualOtpScreenProps) {
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const lock = useRef(false);
  const { secondsRemaining, startCooldown } = useOtpCooldown(retryAt, onRetryAt);
  const isCooldownActive = secondsRemaining > 0;

  const resendOtp = async () => {
    if (lock.current || Date.now() < retryAt) return;
    lock.current = true;
    setResending(true);
    setError(null);
    const result = await sendPhoneOtp(phoneNumber);
    lock.current = false;
    setResending(false);

    if (result.ok) {
      setCode("");
      startCooldown(30);
    } else {
      setError(result.message ?? "Could not resend the verification code.");

      if (result.retryAfterSeconds) {
        startCooldown(result.retryAfterSeconds);
      } else if (result.retryAfterMinutes) {
        startCooldown(result.retryAfterMinutes * 60);
      }
    }
  };

  const verify = async () => {
    if (lock.current || code.length !== 6) return;
    lock.current = true;
    setBusy(true);
    setError(null);

    const result = await verifyPhoneOtp(
      phoneNumber,
      code,
      termsAccepted,
      termsVersion,
    );

    lock.current = false;
    setBusy(false);

    if (result.ok && result.token) onVerified(result.token);
    else setError(result.message ?? "Incorrect or expired code.");
  };

  return (
    <ScreenShell
      title="Enter Verification Code"
      subtitle={`Enter the latest code for ${maskPhoneNumber(phoneNumber)}. Codes expire after 5 minutes.`}
    >
      <div className="flex min-h-24 w-full max-w-md items-center justify-center rounded-2xl bg-white px-6 py-6 text-5xl font-bold tracking-[0.5em] text-slate-800 shadow-sm">
        {code.padEnd(6, "\u00A0")}
      </div>
      {error && <p role="alert" className="max-w-md text-center text-lg font-medium text-red-600">{error}</p>}
      <Keypad
        onDigit={(digit) =>
          setCode((prev) => (prev.length >= 6 ? prev : prev + digit))
        }
        onBackspace={() => setCode((prev) => prev.slice(0, -1))}
      />
      <div className="flex flex-wrap justify-center gap-3">
      <KioskButton
        variant="ghost"
        onClick={resendOtp}
        disabled={busy || resending || isCooldownActive}
        className="disabled:opacity-100"
      >
        {resending
          ? "Sending..."
          : isCooldownActive
            ? `Re-send OTP (${secondsRemaining}s)`
            : "Re-send OTP"}
      </KioskButton>
        <KioskButton variant="ghost" onClick={onCancel} disabled={busy || resending}>
          Back
        </KioskButton>
        <KioskButton onClick={verify} disabled={busy || resending || code.length !== 6}>
          {busy ? "Verifying..." : "Verify"}
        </KioskButton>
      </div>
    </ScreenShell>
  );
}
