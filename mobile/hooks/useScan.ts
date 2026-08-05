import { useState, useRef, useCallback } from "react";
import { CameraView, useCameraPermissions } from "expo-camera";
import {
  Photo,
  ScanResult,
  Status,
  MATERIAL_META,
  classifyRecyclable,
} from "../lib/scan-service";

export function useScan() {
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView | null>(null);

  const [status, setStatus] = useState<Status>("idle");
  const [capturedPhoto, setCapturedPhoto] = useState<Photo | null>(null);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const reset = useCallback(() => {
    setResult(null);
    setCapturedPhoto(null);
    setErrorMsg(null);
    setStatus("idle");
  }, []);

  const handleCapture = useCallback(async () => {
    if (!cameraRef.current || status !== "idle") return;

    try {
      setStatus("capturing");

      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.8,
        skipProcessing: false,
      });

      if (!photo?.uri) {
        throw new Error("No photo captured");
      }

      setCapturedPhoto(photo);

      setStatus("classifying");

      const data = await classifyRecyclable(photo);

      setResult(data);
      setErrorMsg(null);

      setStatus("result");
    } catch (err: any) {
      const msg =
        err instanceof Error && err.message
          ? err.message
          : "Couldn't classify that item. Check your connection and try again.";

      setErrorMsg(msg);
      setResult(null);
      setStatus("result");
    }
  }, [status]);

  const meta = result ? MATERIAL_META[result.material] : MATERIAL_META.unknown;
  const isBusy = status === "capturing" || status === "classifying";
  const showingResult = status === "result";
  const hasError = !!errorMsg;

  return {
    permission,
    requestPermission,
    cameraRef,
    status,
    capturedPhoto,
    result,
    errorMsg,
    meta,
    isBusy,
    showingResult,
    hasError,
    handleCapture,
    reset,
  };
}
