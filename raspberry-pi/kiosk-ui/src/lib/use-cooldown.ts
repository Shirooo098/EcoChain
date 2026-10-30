import { useEffect, useState } from "react";

export interface OtpCooldownProps {
  retryAt: number;
  onRetryAt: (deadline: number) => void;
}

export function useOtpCooldown(retryAt: number, onRetryAt: (deadline: number) => void) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(interval);
  }, []);
  return {
    secondsRemaining: Math.max(0, Math.ceil((retryAt - now) / 1000)),
    startCooldown: (seconds: number) => {
      setNow(Date.now());
      onRetryAt(Date.now() + seconds * 1000);
    },
  };
}
