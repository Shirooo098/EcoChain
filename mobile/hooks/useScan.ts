import { useState, useRef, useCallback } from "react";
import { CameraView, useCameraPermissions, PermissionResponse } from "expo-camera";
import { Photo, ScanResult, Status, MATERIAL_META, classifyRecyclable } from "../lib/scan-service";

export type ScanState = {
  status: Status;
  photo: Photo | null;
  result: (ScanResult & { meta: typeof MATERIAL_META[keyof typeof MATERIAL_META] }) | null;
  error: string | null;
};

export type ScanActions = {
  capture: () => Promise<void>;
  reset: () => void;
};

export type ScanCamera = {
  ref: React.RefObject<CameraView>;
  permission: PermissionResponse | null;
  requestPermission: () => Promise<PermissionResponse>;
};

export function useScan() {
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);

  const [state, setState] = useState<ScanState>({
    status: "idle",
    photo: null,
    result: null,
    error: null,
  });

  const reset = useCallback(() => {
    setState({
      status: "idle",
      photo: null,
      result: null,
      error: null,
    });
  }, []);

  const capture = useCallback(async () => {
    if (!cameraRef.current || state.status !== "idle") return;

    try {
      setState(s => ({ ...s, status: "capturing" }));

      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.8,
        skipProcessing: false,
      });

      if (!photo?.uri) {
        throw new Error("No photo captured");
      }

      setState(s => ({ ...s, photo, status: "classifying" }));

      const data = await classifyRecyclable(photo);
      
      setState(s => ({
        ...s,
        status: "result",
        result: {
          ...data,
          meta: MATERIAL_META[data.material] || MATERIAL_META.unknown,
        },
        error: null,
      }));

    } catch (err: any) {
      const msg = err instanceof Error && err.message
        ? err.message
        : "Couldn't classify that item. Check your connection and try again.";

      setState(s => ({
        ...s,
        status: "result",
        result: null,
        error: msg,
      }));
    }
  }, [state.status]);

  return {
    camera: {
      ref: cameraRef,
      permission,
      requestPermission,
    },
    scanState: state,
    actions: {
      capture,
      reset,
    }
  };
}
