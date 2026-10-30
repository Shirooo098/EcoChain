import type { ReactNode } from "react";

interface KioskButtonProps {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  variant?: "primary" | "secondary" | "ghost" | "danger";
  className?: string;
}

const VARIANTS: Record<NonNullable<KioskButtonProps["variant"]>, string> = {
  primary: "bg-sky-500 text-white hover:bg-sky-600 active:bg-sky-700",
  secondary:
    "bg-slate-100 text-slate-800 hover:bg-slate-200 active:bg-slate-300",
  ghost: "bg-transparent text-slate-600 hover:bg-slate-100",
  danger: "bg-red-500 text-white hover:bg-red-600",
};

export function KioskButton({
  children,
  onClick,
  disabled,
  variant = "primary",
  className = "",
}: KioskButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`rounded-2xl px-8 py-5 text-xl font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${VARIANTS[variant]} ${className}`}
    >
      {children}
    </button>
  );
}

interface KeypadProps {
  onDigit: (digit: string) => void;
  onBackspace: () => void;
}

/** Large touchscreen numeric pad for phone number and OTP entry. */
export function Keypad({ onDigit, onBackspace }: KeypadProps) {
  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];

  return (
    <div className="grid w-full max-w-md grid-cols-3 gap-3">
      {keys.map((key) => (
        <button
          key={key}
          type="button"
          onClick={() => onDigit(key)}
          className="rounded-2xl bg-white py-5 text-2xl font-bold text-slate-800 shadow-sm transition-colors hover:bg-sky-50 active:bg-sky-100"
        >
          {key}
        </button>
      ))}
      <div />
      <button
        type="button"
        onClick={() => onDigit("0")}
        className="rounded-2xl bg-white py-5 text-2xl font-bold text-slate-800 shadow-sm transition-colors hover:bg-sky-50 active:bg-sky-100"
      >
        0
      </button>
      <button
        type="button"
        onClick={onBackspace}
        aria-label="Backspace"
        className="rounded-2xl bg-slate-100 py-5 text-2xl font-bold text-slate-700 shadow-sm transition-colors hover:bg-slate-200 active:bg-slate-300"
      >
        ⌫
      </button>
    </div>
  );
}

export function ScreenShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 p-6 sm:p-10">
      <header className="text-center">
        <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">
          {title}
        </h1>
        {subtitle && <p className="mt-2 text-lg text-slate-500">{subtitle}</p>}
      </header>
      {children}
    </main>
  );
}

export function prettyMaterialName(className: string): string {
  const labels: Record<string, string> = {
    aluminum_can: "Aluminum Can",
    hdpe: "HDPE Plastic",
    paper_cup: "Paper Cup",
    pet_bottle: "PET Bottle",
    plastic_cup: "Plastic Cup",
    tin_can: "Tin Can",
  };

  const suffix = className.endsWith("_good")
    ? "_good"
    : className.endsWith("_bad")
      ? "_bad"
      : "";

  const base = suffix ? className.slice(0, -suffix.length) : className;
  const label = labels[base] ?? base;

  return suffix ? `${label} (${suffix === "_good" ? "Good" : "Bad"})` : label;
}
