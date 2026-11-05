import React, { useRef, useState, useCallback, useEffect } from "react"
import jsQR from "jsqr"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Camera, CameraOff, ScanLine } from "lucide-react"

export interface QrScannerPanelProps {
  onDetected: (code: string) => void
  busy: boolean
}

export const QrScannerPanel: React.FC<QrScannerPanelProps> = ({ onDetected, busy }) => {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const rafRef = useRef<number | null>(null)

  const [isCameraOn, setIsCameraOn] = useState(false)
  const [cameraError, setCameraError] = useState<string | null>(null)

  const stopCamera = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current)
    streamRef.current?.getTracks().forEach((track) => track.stop())
    streamRef.current = null
    setIsCameraOn(false)
  }, [])

  const tick = useCallback(() => {
    const video = videoRef.current
    const canvas = canvasRef.current

    if (video && canvas && video.readyState === video.HAVE_ENOUGH_DATA) {
      canvas.width = video.videoWidth
      canvas.height = video.videoHeight
      const ctx = canvas.getContext("2d")

      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
        const result = jsQR(imageData.data, imageData.width, imageData.height)

        if (result?.data) {
          onDetected(result.data)
          stopCamera()

          return
        }
      }
    }

    rafRef.current = requestAnimationFrame(tick)
  }, [onDetected, stopCamera])

  const startCamera = useCallback(async () => {
    setCameraError(null)

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      })

      streamRef.current = stream

      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play()
      }

      setIsCameraOn(true)
      rafRef.current = requestAnimationFrame(tick)
    } catch (err) {
      console.error("Camera start failed:", err)
      setCameraError(
        "Camera access denied or unavailable. Allow camera access in your browser settings, or enter the code manually below."
      )
    }
  }, [tick])

  useEffect(() => stopCamera, [stopCamera])

  // a QR left in frame would be re-read after the request, replacing the result with "already redeemed"
  // isCameraOn covers a camera that finishes starting (permission prompt) after busy began
  useEffect(() => {
    if (busy && isCameraOn) stopCamera()
  }, [busy, isCameraOn, stopCamera])

  return (
    <Card>
      <CardContent className="p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="font-semibold ui-label">QR Scanner</h3>
            <p className="text-xs text-muted-foreground ui-label">
              Scan the redemption code shown on the member's device.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground shrink-0 ui-label">
            <span
              className={`h-1.5 w-1.5 rounded-full ${isCameraOn ? "bg-success" : "bg-muted-foreground"}`}
            />
            {isCameraOn ? "Camera on" : "Camera off"}
          </span>
        </div>

        <div className="relative w-full aspect-square sm:aspect-video rounded-lg overflow-hidden bg-black border border-border">
          <video
            ref={videoRef}
            className={`h-full w-full object-cover ${isCameraOn ? "block" : "hidden"}`}
            muted
            playsInline
          />
          <canvas ref={canvasRef} className="hidden" />

          {!isCameraOn && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-muted-foreground">
              <CameraOff className="h-6 w-6" />
              <span className="text-xs ui-label">Camera preview is off</span>
            </div>
          )}

          {/* corner brackets */}
          <div className="pointer-events-none absolute inset-8 sm:inset-12">
            <span className="absolute top-0 left-0 h-6 w-6 border-t-2 border-l-2 border-primary" />
            <span className="absolute top-0 right-0 h-6 w-6 border-t-2 border-r-2 border-primary" />
            <span className="absolute bottom-0 left-0 h-6 w-6 border-b-2 border-l-2 border-primary" />
            <span className="absolute bottom-0 right-0 h-6 w-6 border-b-2 border-r-2 border-primary" />
          </div>
        </div>

        {cameraError && (
          <p role="alert" className="text-xs text-destructive">{cameraError}</p>
        )}

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground ui-label">
            <ScanLine className="h-3.5 w-3.5" />
            {isCameraOn ? "Scanning..." : "Waiting for QR code..."}
          </span>
          <Button
            onClick={isCameraOn ? stopCamera : startCamera}
            disabled={busy}
            className="gap-2 w-full sm:w-auto"
          >
            <Camera className="h-4 w-4" />
            {isCameraOn ? "Stop Scanning" : "Start Scanning"}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}