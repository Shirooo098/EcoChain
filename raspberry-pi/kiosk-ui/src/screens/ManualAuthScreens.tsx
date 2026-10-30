import { useState } from "react";
import { Keypad, KioskButton, ScreenShell } from "../components/ui";
import { maskPhoneNumber, sendPhoneOtp, verifyPhoneOtp } from "../lib/auth";

interface ManualPhoneScreenProps {
  onCodeSent: (
    phoneNumber: string,
    termsAccepted: boolean,
    termsVersion: string,
  ) => void;
  onCancel: () => void;
}

const MAX_DIGITS = 11;

/** Touchscreen numeric keypad for entering the phone number that receives the SMS OTP. */
export function ManualPhoneScreen({
  onCodeSent,
  onCancel,
}: ManualPhoneScreenProps) {
  const [digits, setDigits] = useState("");
  const [busy, setBusy] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const formatted = digits.startsWith("0")
    ? digits.replace(/(\d{4})(\d{3})(\d{0,4}).*/, "$1 $2 $3").trim()
    : digits;

  const requestOtp = async () => {
    if (
      digits.length !== MAX_DIGITS ||
      !digits.startsWith("09") ||
      !termsAccepted
    ) {
      setError("Enter an 11-digit mobile number starting with 09.");

      return;
    }

    setBusy(true);
    setError(null);
    const result = await sendPhoneOtp(digits);
    setBusy(false);

    if (result.ok && result.termsVersion)
      onCodeSent(digits, termsAccepted, result.termsVersion);
    else setError(result.message ?? "Could not send the verification code.");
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
      {error && <p className="text-lg font-medium text-red-600">{error}</p>}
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
        <KioskButton variant="ghost" onClick={onCancel}>
          Back
        </KioskButton>
        <KioskButton
          onClick={requestOtp}
          disabled={busy || digits.length !== MAX_DIGITS}
        >
          {busy ? "Sending..." : "Send Code"}
        </KioskButton>
      </div>
    </ScreenShell>
  );
}

interface ManualOtpScreenProps {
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
}: ManualOtpScreenProps) {
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const verify = async () => {
    setBusy(true);
    setError(null);

    const result = await verifyPhoneOtp(
      phoneNumber,
      code,
      termsAccepted,
      termsVersion,
    );

    setBusy(false);

    if (result.ok && result.token) onVerified(result.token);
    else setError(result.message ?? "Incorrect or expired code.");
  };

  return (
    <ScreenShell
      title="Enter Verification Code"
      subtitle={`Code sent via SMS to ${maskPhoneNumber(phoneNumber)}`}
    >
      <div className="flex min-h-24 w-full max-w-md items-center justify-center rounded-2xl bg-white px-6 py-6 text-5xl font-bold tracking-[0.5em] text-slate-800 shadow-sm">
        {code.padEnd(6, "\u00A0")}
      </div>
      {error && <p className="text-lg font-medium text-red-600">{error}</p>}
      <Keypad
        onDigit={(digit) =>
          setCode((prev) => (prev.length >= 6 ? prev : prev + digit))
        }
        onBackspace={() => setCode((prev) => prev.slice(0, -1))}
      />
      <div className="flex gap-4">
        <KioskButton variant="ghost" onClick={onCancel}>
          Back
        </KioskButton>
        <KioskButton onClick={verify} disabled={busy || code.length !== 6}>
          {busy ? "Verifying..." : "Verify"}
        </KioskButton>
      </div>
    </ScreenShell>
  );
}
