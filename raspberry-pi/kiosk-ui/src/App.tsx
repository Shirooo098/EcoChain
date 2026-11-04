import { useCallback, useEffect, useRef, useState } from "react";
import { IdleScreen } from "./screens/IdleScreen";
import {
  ManualOtpScreen,
  ManualPhoneScreen,
} from "./screens/ManualAuthScreens";
import { ScanScreen } from "./screens/ScanScreen";
import {
  OutOfServiceScreen,
  RejectedScreen,
  ReviewScreen,
  SortingScreen,
  ThankYouScreen,
  WeighScreen,
  type PendingItem,
} from "./screens/FlowScreens";
import { useOnline } from "./lib/use-online";
import { useHealthLock } from "./lib/use-health-lock";
import {
  submitSubmission,
  flushQueue,
  queuedSubmissionCount,
  sortItem,
  SortRefusedError,
} from "./lib/submission";
import { createQrReservation } from "./lib/auth";
import { SYNC_INTERVAL_MS } from "./lib/config";

type Screen =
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
  | { name: "review" }
  | { name: "thankyou"; queued: boolean; points?: number };

export default function App() {
  const online = useOnline();
  const [otpRetryAt, setOtpRetryAt] = useState(0);
  const [screen, setScreen] = useState<Screen>({ name: "idle" });
  const [reservationId, setReservationId] = useState<string | null>(null);
  const [items, setItems] = useState<PendingItem[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [pendingCount, setPendingCount] = useState(queuedSubmissionCount());
  // A ref, not state: a double tap fires twice before the re-render hides Continue.
  const sortingRef = useRef(false);

  const resetSession = useCallback(() => {
    setReservationId(null);
    setItems([]);
    setScreen({ name: "idle" });
  }, []);

  // Idle shows Out of Service while the service reports it; a restart unlocks it.
  useHealthLock(
    screen.name === "idle" || screen.name === "out-of-service",
    (outOfService) =>
      setScreen((current) => {
        if (outOfService && current.name === "idle")
          return { name: "out-of-service", takeBack: false };

        if (!outOfService && current.name === "out-of-service")
          return { name: "idle" };

        return current;
      }),
  );

  /** Sorted items can't be returned, so finalize them before locking the Kiosk. */
  const finalizeAndLock = async (
    sortedCount: number,
    takeBack: boolean,
  ) => {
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

  // Background sync worker: silently pushes queued submissions when online.
  useEffect(() => {
    const sync = async () => {
      const synced = await flushQueue();

      if (synced > 0) setPendingCount(queuedSubmissionCount());
    };

    void sync();
    const interval = setInterval(() => void sync(), SYNC_INTERVAL_MS);
    const handleOnline = () => void sync();
    window.addEventListener("online", handleOnline);

    return () => {
      clearInterval(interval);
      window.removeEventListener("online", handleOnline);
    };
  }, []);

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

      if (result.outcome !== "sorted") {
        await finalizeAndLock(
          result.items.length,
          result.outcome === "failed_before_push",
        );

        return;
      }

      setItems(result.items);
      setScreen({ name: "review" });
    } catch (error) {
      // Busy: nothing moved and the item is still in the Chamber, so let the User retry.
      if (error instanceof SortRefusedError && error.reason === "busy") {
        setScreen({ name: "weigh", item });

        return;
      }

      // Already Out of Service: nothing moved, so the item is still in the Chamber.
      if (error instanceof SortRefusedError && error.status === 503) {
        await finalizeAndLock(items.length, true);

        return;
      }

      alert(error instanceof Error ? error.message : "Sorting failed.");
      setScreen({ name: "review" });
    } finally {
      sortingRef.current = false;
    }
  };

  const handleSubmit = async () => {
    if (!reservationId) return;
    setSubmitting(true);

    try {
      const result = await submitSubmission(reservationId);

      setPendingCount(queuedSubmissionCount());
      setItems([]);
      setScreen({
        name: "thankyou",
        queued: result.outcome === "queued",
        points: result.totalPoints,
      });
      setTimeout(resetSession, 8_000);
    } catch (error) {
      alert(error instanceof Error ? error.message : "Submission failed.");
    } finally {
      setSubmitting(false);
    }
  };

  switch (screen.name) {
    case "auth-phone":
      return (
        <ManualPhoneScreen
          retryAt={otpRetryAt}
          onRetryAt={setOtpRetryAt}
          initialPhoneNumber={screen.initialPhoneNumber}
          initialTermsAccepted={screen.initialTermsAccepted}
          onCodeSent={(phoneNumber, termsAccepted, termsVersion) =>
            setScreen({
              name: "auth-otp",
              phoneNumber,
              termsAccepted,
              termsVersion,

            })
          }
          onCancel={() => setScreen({ name: "idle" })}
        />
      );
    case "auth-otp":
      return (
        <ManualOtpScreen
          phoneNumber={screen.phoneNumber}
          termsAccepted={screen.termsAccepted}
          termsVersion={screen.termsVersion}
          retryAt={otpRetryAt}
          onRetryAt={setOtpRetryAt}
          onVerified={(token) => {
            setReservationId(token);
            setScreen({ name: "scan" });
          }}
          onCancel={() =>
            setScreen({
              name: "auth-phone",
              initialPhoneNumber: screen.phoneNumber,
              initialTermsAccepted: screen.termsAccepted,
            })
          }
        />
      );
    case "scan":
      return (
        <ScanScreen
          onDetected={handleDetected}
          onReject={() => setScreen({ name: "rejected" })}
        />
      );
    case "rejected":
      return (
        <RejectedScreen
          onRetry={() => setScreen({ name: "scan" })}
          onCancel={resetSession}
        />
      );
    case "weigh":
      return (
        <WeighScreen
          item={screen.item}
          onWeighed={handleWeighed}
          onCancel={() => setScreen({ name: "review" })}
        />
      );
    case "sorting":
      return <SortingScreen />;
    case "out-of-service":
      return <OutOfServiceScreen takeBack={screen.takeBack} />;
    case "review":
      return (
        <ReviewScreen
          items={items}
          submitting={submitting}
          onAddMore={() => setScreen({ name: "scan" })}
          onSubmit={handleSubmit}
          onCancel={resetSession}
        />
      );
    case "thankyou":
      return (
        <ThankYouScreen
          queued={screen.queued}
          points={screen.points}
          onDone={resetSession}
        />
      );
    default:
      return (
        <IdleScreen
          online={online}
          pendingCount={pendingCount}
          onAuthenticated={async (depositPass) => {
            const result = await createQrReservation(depositPass);

            if (result.ok && result.reservationId) {
              setReservationId(result.reservationId);
              setScreen({ name: "scan" });
            } else {
              alert(result.message ?? "This QR pass is unavailable.");
            }
          }}
          onManualEntry={() => setScreen({ name: "auth-phone" })}
        />
      );
  }
}
