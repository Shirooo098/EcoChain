import { useCallback, useEffect, useRef, useState } from "react";
import { ScreenShell } from "../components/ui";
import { SCAN_POLL_INTERVAL_MS, SCAN_WINDOW_MS } from "../lib/config";
import { pollScan, type ScanResult } from "../lib/kiosk-api";
import { useWebcam } from "../lib/use-webcam";

interface ScanScreenProps {
  onDetected: (className: string) => void;
  onReject: () => void;
}

/**
 * Live camera feed with a continuous poll loop against the local YOLO
 * service. A 5-second Scan Window auto-advances to weighing when an item is
 * recognized; expiring empty triggers the Unrecognized Item Rejection state.
 */
export function ScanScreen({ onDetected, onReject }: ScanScreenProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const settledRef = useRef(false);
  const { status: liveStatus } = useWebcam(videoRef);

  const [remainingMs, setRemainingMs] = useState(SCAN_WINDOW_MS);
  const [lastResult, setLastResult] = useState<ScanResult | null>(null);

  // Latest-callback refs keep the scan loop stable across parent re-renders.
  const handlersRef = useRef({ onDetected, onReject });
  handlersRef.current = { onDetected, onReject };

  const finish = useCallback((result: ScanResult | null) => {
    if (settledRef.current) return;
    settledRef.current = true;

    if (result?.status === "detected" && result.className)
      handlersRef.current.onDetected(result.className);
    else handlersRef.current.onReject();
  }, []);

  useEffect(() => {
    let cancelled = false;
    let pollTimer: ReturnType<typeof setTimeout> | null = null;

    // Scan Window timer.
    const startedAt = Date.now();

    const countdown = setInterval(() => {
      const remaining = Math.max(0, SCAN_WINDOW_MS - (Date.now() - startedAt));
      setRemainingMs(remaining);

      if (remaining === 0) {
        clearInterval(countdown);
        finish(null);
      }
    }, 100);

    // ~200ms detection polling loop.
    const poll = async () => {
      try {
        const result = await pollScan();

        if (!cancelled && !settledRef.current) {
          setLastResult(result);

          if (result.status === "detected") {
            finish(result);

            return;
          }
        }
      } catch {
        // service unreachable — status stays "connecting"/"live"; retry
      }

      if (!cancelled && !settledRef.current)
        pollTimer = setTimeout(poll, SCAN_POLL_INTERVAL_MS);
    };

    void poll();

    return () => {
      cancelled = true;
      clearInterval(countdown);

      if (pollTimer) clearTimeout(pollTimer);
    };
  }, [finish]);

  return (
    <ScreenShell
      title="Place Your Item in the Bin"
      subtitle="Hold it steady — we're identifying the material."
    >
      <div className="relative h-[42vh] w-[60vw] max-w-3xl overflow-hidden rounded-3xl border-4 border-sky-200 bg-slate-900 shadow-xl">
        <video
          ref={videoRef}
          muted
          playsInline
          className="h-full w-full object-cover"
        />
        {liveStatus === "unavailable" && (
          <div className="absolute inset-x-0 top-0 bg-red-500/90 px-6 py-2 text-center text-lg font-semibold text-white">
            Camera unavailable — please call an attendant
          </div>
        )}
        <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-slate-900/80 px-6 py-3 text-lg text-white">
          <span>
            {lastResult?.status === "detected"
              ? "Item detected!"
              : liveStatus === "live"
                ? "Scanning..."
                : liveStatus === "connecting"
                  ? "Starting camera..."
                  : "Waiting for detection service..."}
          </span>
          <span className="font-bold tabular-nums">
            {(remainingMs / 1000).toFixed(1)}s
          </span>
        </div>
      </div>

      <div className="h-3 w-[60vw] max-w-3xl overflow-hidden rounded-full bg-slate-200">
        <div
          className="h-full rounded-full bg-sky-500 transition-[width] duration-100"
          style={{ width: `${(remainingMs / SCAN_WINDOW_MS) * 100}%` }}
        />
      </div>
    </ScreenShell>
  );
}
