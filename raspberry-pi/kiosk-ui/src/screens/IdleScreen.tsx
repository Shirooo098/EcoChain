import { useCallback, useEffect, useRef, useState } from "react";
import jsQR from "jsqr";
import { KioskButton } from "../components/ui";
import { parseQrSessionPayload } from "../lib/auth";
import { useWebcam } from "../lib/use-webcam";

interface IdleScreenProps {
  online: boolean;
  pendingCount: number;
  onAuthenticated: (token: string) => void;
  onManualEntry: () => void;
}

/**
 * Branded welcome screen. Activates the webcam and scans the mobile app's
 * QR code to extract a one-use opaque deposit pass.
 */
export function IdleScreen({
  online,
  pendingCount,
  onAuthenticated,
  onManualEntry,
}: IdleScreenProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number | null>(null);
  const { status: webcamStatus, stop } = useWebcam(videoRef);

  const [qrMessage, setQrMessage] = useState<string | null>(null);

  // Latest-callback ref keeps the camera loop stable across parent re-renders.
  const onAuthenticatedRef = useRef(onAuthenticated);
  onAuthenticatedRef.current = onAuthenticated;

  const handleDetected = useCallback(
    (raw: string) => {
      const parsed = parseQrSessionPayload(raw);

      if (!parsed) {
        setQrMessage(
          "That QR code is not an EcoChain pass. Show the code from the mobile app.",
        );

        return;
      }

      stop();
      onAuthenticatedRef.current(parsed.depositPass);
    },
    [stop],
  );

  const tick = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (video && canvas && video.readyState === video.HAVE_ENOUGH_DATA) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext("2d");

      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        const result = jsQR(
          ctx.getImageData(0, 0, canvas.width, canvas.height).data,
          canvas.width,
          canvas.height,
        );

        if (result?.data) {
          handleDetected(result.data);

          return;
        }
      }
    }

    rafRef.current = requestAnimationFrame(tick);
  }, [handleDetected]);

  useEffect(() => {
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [tick]);

  return (
    <main className="flex h-screen flex-col items-center justify-between p-12">
      <header className="text-center">
        <div className="mb-3 text-6xl font-black tracking-tight">
          <span className="text-emerald-600">Eco</span>
          <span className="text-sky-500">Chain</span>
        </div>
        <p className="text-2xl font-semibold text-slate-700">
          Welcome! Ready to recycle?
        </p>
        <p className="mt-1 text-lg text-slate-500">
          Earn Eco-Points for every item you deposit.
        </p>
      </header>

      <section className="flex flex-col items-center gap-4">
        <p className="text-xl font-medium text-slate-600">
          Scan your QR pass from the mobile app
        </p>
        <div className="relative h-[46vh] w-[62vw] max-w-3xl overflow-hidden rounded-3xl border-4 border-sky-200 bg-slate-900 shadow-xl">
          <video
            ref={videoRef}
            muted
            playsInline
            className="h-full w-full object-cover"
          />
          <canvas ref={canvasRef} className="hidden" />
          <div className="pointer-events-none absolute inset-10">
            <span className="absolute left-0 top-0 h-14 w-14 rounded-tl-lg border-t-8 border-l-8 border-sky-400" />
            <span className="absolute right-0 top-0 h-14 w-14 rounded-tr-lg border-t-8 border-r-8 border-sky-400" />
            <span className="absolute bottom-0 left-0 h-14 w-14 rounded-bl-lg border-b-8 border-l-8 border-sky-400" />
            <span className="absolute bottom-0 right-0 h-14 w-14 rounded-br-lg border-b-8 border-r-8 border-sky-400" />
          </div>
          {(webcamStatus === "unavailable" || qrMessage) && (
            <div className="absolute inset-x-0 bottom-0 bg-slate-900/85 px-6 py-3 text-center text-lg text-white">
              {webcamStatus === "unavailable"
                ? "Camera unavailable — use Manual Entry below."
                : qrMessage}
            </div>
          )}
        </div>
      </section>

      <footer className="flex flex-col items-center gap-3">
        {!online && (
          <div className="rounded-full bg-red-100 px-5 py-2 text-base font-semibold text-red-700">
            Offline — points will sync when reconnected
          </div>
        )}
        {pendingCount > 0 && (
          <div className="rounded-full bg-amber-100 px-5 py-2 text-base font-semibold text-amber-800">
            {pendingCount} submission{pendingCount === 1 ? "" : "s"} waiting to
            sync
          </div>
        )}
        <KioskButton
          variant="secondary"
          onClick={onManualEntry}
          disabled={!online}
        >
          Manual Entry
        </KioskButton>
        {!online && (
          <p className="text-sm text-slate-500">Manual entry requires WiFi</p>
        )}
      </footer>
    </main>
  );
}
