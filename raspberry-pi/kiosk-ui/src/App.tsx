import { useEffect, useState } from "react";
import { IdleScreen } from "./screens/IdleScreen";
import {
  ManualOtpScreen,
  ManualPhoneScreen,
} from "./screens/ManualAuthScreens";
import { ScanScreen } from "./screens/ScanScreen";
import {
  IdleCountdown,
  OutOfServiceScreen,
  RejectedScreen,
  ReviewScreen,
  SessionEndedScreen,
  SortingScreen,
  ThankYouScreen,
  WeighScreen,
} from "./screens/FlowScreens";
import { useOnline } from "./lib/use-online";
import { useHealthLock } from "./lib/use-health-lock";
import { useIdleSubmit } from "./lib/use-idle-submit";
import { useKioskSession } from "./lib/use-kiosk-session";
import { flushQueue, queuedSubmissionCount } from "./lib/submission";
import { createQrReservation } from "./lib/auth";
import { SYNC_INTERVAL_MS } from "./lib/config";

// Screens where an idle countdown makes no sense: the machine is busy or the session is over.
const NO_IDLE_SUBMIT = new Set([
  "sorting",
  "thankyou",
  "out-of-service",
  "session-ended",
]);

export default function App() {
  const online = useOnline();
  const [otpRetryAt, setOtpRetryAt] = useState(0);
  const [pendingCount, setPendingCount] = useState(queuedSubmissionCount());
  const session = useKioskSession();
  const { screen, setScreen, items } = session;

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

  // The next User must never see or inherit a walked-away session.
  const idle = useIdleSubmit(
    items.length > 0 && !NO_IDLE_SUBMIT.has(screen.name),
    () => void session.autoSubmit(),
  );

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

  const content = renderScreen();

  return idle.countdown == null ? (
    content
  ) : (
    <>
      {content}
      <IdleCountdown seconds={idle.countdown} onStillHere={idle.stillHere} />
    </>
  );

  function renderScreen() {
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
            onVerified={session.startSession}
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
            onDetected={session.handleDetected}
            onReject={() => setScreen({ name: "rejected" })}
          />
        );
      case "rejected":
        return (
          <RejectedScreen
            onRetry={() => setScreen({ name: "scan" })}
            onCancel={() =>
              items.length > 0
                ? setScreen({ name: "review" })
                : session.resetSession()
            }
          />
        );
      case "weigh":
        return (
          <WeighScreen
            item={screen.item}
            onWeighed={session.handleWeighed}
            onCancel={() => setScreen({ name: "review" })}
          />
        );
      case "sorting":
        return <SortingScreen />;
      case "out-of-service":
        return <OutOfServiceScreen takeBack={screen.takeBack} />;
      case "session-ended":
        return <SessionEndedScreen onDone={session.resetSession} />;
      case "review":
        return (
          <ReviewScreen
            items={items}
            submitting={session.submitting}
            onAddMore={() => setScreen({ name: "scan" })}
            onSubmit={session.handleSubmit}
            onCancel={items.length === 0 ? session.endSession : undefined}
          />
        );
      case "thankyou":
        return (
          <ThankYouScreen
            queued={screen.queued}
            points={screen.points}
            onDone={session.resetSession}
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
                session.startSession(result.reservationId);
              } else {
                alert(result.message ?? "This QR pass is unavailable.");
              }
            }}
            onManualEntry={() => setScreen({ name: "auth-phone" })}
          />
        );
    }
  }
}
