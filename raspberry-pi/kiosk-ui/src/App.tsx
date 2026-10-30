import { useCallback, useEffect, useState } from "react";
import { IdleScreen } from "./screens/IdleScreen";
import {
  ManualOtpScreen,
  ManualPhoneScreen,
} from "./screens/ManualAuthScreens";
import { ScanScreen } from "./screens/ScanScreen";
import {
  RejectedScreen,
  ReviewScreen,
  ThankYouScreen,
  WeighScreen,
  type PendingItem,
} from "./screens/FlowScreens";
import { useOnline } from "./lib/use-online";
import {
  submitSubmission,
  flushQueue,
  queuedSubmissionCount,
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

  const resetSession = useCallback(() => {
    setReservationId(null);
    setItems([]);
    setScreen({ name: "idle" });
  }, []);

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
    const qualityState = className.endsWith("_bad") ? "bad" : "good";
    setScreen({
      name: "weigh",
      item: { materialType: className, qualityState },
    });
  };

  const handleWeighed = (grams: number) => {
    if (screen.name !== "weigh") return;
    const weighedItem = { ...screen.item, measuredWeightGrams: grams };
    setItems((prev) => [...prev, weighedItem]);
    setScreen({ name: "review" });
  };

  const handleSubmit = async () => {
    if (!reservationId) return;
    setSubmitting(true);

    try {
      const result = await submitSubmission(reservationId, {
        items: items.map(
          ({ materialType, qualityState, measuredWeightGrams }) => ({
            // Split the raw YOLO class name here, next to where it was detected;
            // the backend accepts only base types + qualityState.
            materialType: materialType.replace(/_(good|bad)$/, ""),
            qualityState,
            measuredWeightGrams: measuredWeightGrams ?? 0,
          }),
        ),
      });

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
