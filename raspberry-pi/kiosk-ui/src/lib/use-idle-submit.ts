import { useCallback, useEffect, useRef, useState } from "react";

export const IDLE_MS = 60_000;
export const COUNTDOWN_S = 15;

/**
 * While `active`, ~60 s without pointer or key input starts a 15 s countdown;
 * any input (or `stillHere`) cancels it, and reaching zero calls `onTimeout`, then
 * re-arms, so a failed submit is retried instead of leaving the session on screen.
 */
export function useIdleSubmit(active: boolean, onTimeout: () => void) {
  const [countdown, setCountdown] = useState<number | null>(null);
  const onTimeoutRef = useRef(onTimeout);
  const lastInput = useRef(0);

  const stillHere = useCallback(() => {
    lastInput.current = Date.now();
    setCountdown(null);
  }, []);

  useEffect(() => {
    onTimeoutRef.current = onTimeout;
  });

  useEffect(() => {
    if (!active) return;

    lastInput.current = Date.now();

    const tick = setInterval(() => {
      const idleMs = Date.now() - lastInput.current;

      if (idleMs < IDLE_MS) return;

      const left = COUNTDOWN_S - Math.floor((idleMs - IDLE_MS) / 1000);

      if (left > 0) return setCountdown(left);

      lastInput.current = Date.now();
      setCountdown(null);
      onTimeoutRef.current();
    }, 1_000);

    window.addEventListener("pointerdown", stillHere);
    window.addEventListener("keydown", stillHere);

    return () => {
      clearInterval(tick);
      window.removeEventListener("pointerdown", stillHere);
      window.removeEventListener("keydown", stillHere);
      setCountdown(null);
    };
  }, [active, stillHere]);

  return { countdown, stillHere };
}
