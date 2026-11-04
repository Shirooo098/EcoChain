import { useCallback, useEffect, useRef, useState } from "react";
import type { PendingItem } from "../screens/FlowScreens";
import { SortRefusedError, sortItem, submitSubmission } from "./submission";

export type Screen =
  | { name: "idle" }
  | {
      name: "auth-phone";
      initialPhoneNumber?: string;
      initialTermsAccepted?: boolean;
    }
  | {
      name: "auth-otp";
      phoneNumber: string;
      termsAccepted: boolean;
      termsVersion: string;
    }
  | { name: "scan" }
  | { name: "rejected" }
  | { name: "weigh"; item: PendingItem }
  | { name: "sorting" }
  | { name: "out-of-service"; takeBack: boolean }
  | { name: "session-ended" }
  | { name: "review" }
  | { name: "thankyou"; queued: boolean; points?: number };

const THANK_YOU_MS = 8_000;

/**
 * One User's Submission from reservation to finalization. Sorted items are
 * already committed by the service and can't be returned, so once there is
 * one, every way out of the session finalizes it.
 */
export function useKioskSession() {
  const [screen, setScreen] = useState<Screen>({ name: "idle" });
  const [reservationId, setReservationId] = useState<string | null>(null);
  const [items, setItems] = useState<PendingItem[]>([]);
  const [submitting, setSubmitting] = useState(false);
  // Refs, not state: a double tap fires twice before the re-render hides the button.
  const sortingRef = useRef(false);
  const submittingRef = useRef(false);
  const thankYouTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const resetSession = useCallback(() => {
    if (thankYouTimer.current) clearTimeout(thankYouTimer.current);

    thankYouTimer.current = null;
    setReservationId(null);
    setItems([]);
    setScreen({ name: "idle" });
  }, []);

  useEffect(
    () => () => {
      if (thankYouTimer.current) clearTimeout(thankYouTimer.current);
    },
    [],
  );

  const startSession = (id: string) => {
    setReservationId(id);
    setScreen({ name: "scan" });
  };

  /** `interactive`: the User tapped Submit. Auto-submit must never block the kiosk with a dialog. */
  const submit = async (interactive: boolean) => {
    if (!reservationId || submittingRef.current) return;

    submittingRef.current = true;
    setSubmitting(true);

    try {
      const result = await submitSubmission(reservationId);

      setItems([]);
      setScreen({
        name: "thankyou",
        queued: result.outcome === "queued",
        points: result.totalPoints,
      });
      thankYouTimer.current = setTimeout(resetSession, THANK_YOU_MS);
    } catch (error) {
      if (interactive)
        alert(error instanceof Error ? error.message : "Submission failed.");
      // Auto-submit retries on the next idle countdown; the draft stays durable in the service.
      else console.error("Idle auto-submit failed", error);
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  const handleSubmit = () => submit(true);
  const autoSubmit = () => submit(false);

  /** Leaving the session: finalize when anything was sorted, otherwise just reset. */
  const endSession = () =>
    items.length > 0 ? void handleSubmit() : resetSession();

  /** Sorted items can't be returned, so finalize them before locking the Kiosk. */
  const finalizeAndLock = async (sortedCount: number, takeBack: boolean) => {
    if (reservationId && sortedCount > 0) {
      try {
        await submitSubmission(reservationId);
      } catch (error) {
        // The draft stays in the service's SQLite outbox; the startup backstop finalizes it.
        console.error("Finalizing before Out of Service failed", error);
      }
    }

    setReservationId(null);
    setItems([]);
    setScreen({ name: "out-of-service", takeBack });
  };

  const handleDetected = (className: string) => {
    // The service sorts and the backend scores by base Material Type + Quality State.
    const qualityState = className.endsWith("_bad") ? "bad" : "good";

    setScreen({
      name: "weigh",
      item: {
        materialType: className.replace(/_(good|bad)$/, ""),
        qualityState,
      },
    });
  };

  const handleSortRefused = async (error: SortRefusedError, item: PendingItem) => {
    // Busy: nothing moved and the item is still in the Chamber, so let the User retry.
    if (error.reason === "busy") return setScreen({ name: "weigh", item });

    // Already Out of Service: nothing moved, so the item is still in the Chamber.
    if (error.status === 503) return finalizeAndLock(items.length, true);

    // The draft is gone or already closed (e.g. finalized by the service's restart backstop).
    // Its items are finalized by the service, so drop them here: nothing left to submit.
    if (error.reason === "draft_closed" || error.reason === "draft_not_found") {
      setReservationId(null);
      setItems([]);

      return setScreen({ name: "session-ended" });
    }

    alert("This item can't be added. Please take it back.");
    setScreen({ name: "review" });
  };

  const handleWeighed = async (grams: number) => {
    if (screen.name !== "weigh" || !reservationId || sortingRef.current)
      return;

    const { item } = screen;

    sortingRef.current = true;
    setScreen({ name: "sorting" });

    try {
      const result = await sortItem(reservationId, {
        ...item,
        measuredWeightGrams: grams,
      });

      if (result.outcome !== "sorted")
        return await finalizeAndLock(
          result.items.length,
          result.outcome === "failed_before_push",
        );

      setItems(result.items);
      setScreen({ name: "review" });
    } catch (error) {
      if (error instanceof SortRefusedError)
        return await handleSortRefused(error, item);

      alert(error instanceof Error ? error.message : "Sorting failed.");
      setScreen({ name: "review" });
    } finally {
      sortingRef.current = false;
    }
  };

  return {
    screen,
    setScreen,
    items,
    submitting,
    startSession,
    resetSession,
    endSession,
    handleDetected,
    handleWeighed,
    handleSubmit,
    autoSubmit,
  };
}
