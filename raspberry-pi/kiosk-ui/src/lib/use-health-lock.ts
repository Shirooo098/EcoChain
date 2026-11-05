import { useEffect, useRef } from "react";
import { isOutOfService } from "./kiosk-api";
import { SYNC_INTERVAL_MS } from "./config";

/** While `watching`, polls service health and reports Out of Service changes. */
export function useHealthLock(
  watching: boolean,
  onHealth: (outOfService: boolean) => void,
) {
  const onHealthRef = useRef(onHealth);

  useEffect(() => {
    onHealthRef.current = onHealth;
  });

  useEffect(() => {
    if (!watching) return;

    const check = async () => {
      try {
        onHealthRef.current(await isOutOfService());
      } catch (error) {
        console.warn("Kiosk health check failed", error);
      }
    };

    void check();
    const interval = setInterval(() => void check(), SYNC_INTERVAL_MS);

    return () => clearInterval(interval);
  }, [watching]);
}
