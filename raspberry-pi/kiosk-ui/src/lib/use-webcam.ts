import { useEffect, useRef, useState, type RefObject } from "react";

export type WebcamStatus = "connecting" | "live" | "unavailable";

/**
 * Opens the kiosk webcam and binds it to the given <video> element.
 * Stops the stream on unmount; stop() ends it early.
 */
export function useWebcam(videoRef: RefObject<HTMLVideoElement | null>) {
  const streamRef = useRef<MediaStream | null>(null);
  const [status, setStatus] = useState<WebcamStatus>("connecting");

  const stop = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  };

  useEffect(() => {
    let cancelled = false;
    navigator.mediaDevices
      ?.getUserMedia({ video: { facingMode: "environment" } })
      .then((stream) => {
        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());

          return;
        }

        streamRef.current = stream;
        setStatus("live");

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          void videoRef.current.play();
        }
      })
      .catch(() => setStatus("unavailable"));

    return () => {
      cancelled = true;
      stop();
    };
  }, [videoRef]);

  return { status, stop };
}
