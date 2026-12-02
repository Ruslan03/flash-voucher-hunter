"use client"

import * as React from "react"
import { Camera, CameraOff } from "lucide-react"

import { cn } from "@/lib/utils"

interface QrScannerViewportProps {
  onScan: (decodedText: string) => void
  variant?: "desktop" | "mobile"
  helperText?: string
  className?: string
}

export function QrScannerViewport({
  onScan,
  variant = "desktop",
  helperText = "Point the camera at the voucher QR code",
  className,
}: QrScannerViewportProps) {
  const readerId = React.useId().replace(/:/g, "")
  const containerId = `fvh-qr-reader-${readerId}`
  const onScanRef = React.useRef(onScan)
  const lastScannedRef = React.useRef<{ text: string; at: number } | null>(null)
  const scannerRef = React.useRef<{
    stop: () => Promise<void>
    clear: () => void
  } | null>(null)

  const [cameraState, setCameraState] = React.useState<
    "idle" | "starting" | "active" | "denied"
  >("idle")
  const [cameraMessage, setCameraMessage] = React.useState<string | null>(null)

  React.useEffect(() => {
    onScanRef.current = onScan
  }, [onScan])

  const stopCamera = React.useCallback(async () => {
    const instance = scannerRef.current
    scannerRef.current = null
    if (instance) {
      try {
        await instance.stop()
      } catch {
        // Ignore stop error if not running
      }
      try {
        instance.clear()
      } catch {
        // Ignore clear error
      }
    }
    setCameraState("idle")
  }, [])

  const startCamera = React.useCallback(async () => {
    if (cameraState === "starting" || cameraState === "active") {
      return
    }
    setCameraState("starting")
    setCameraMessage(null)

    try {
      const { Html5Qrcode } = await import("html5-qrcode")
      const scanner = new Html5Qrcode(containerId)
      scannerRef.current = scanner

      await scanner.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 200, height: 200 } },
        (decodedText) => {
          const now = Date.now()
          const last = lastScannedRef.current
          if (last && last.text === decodedText && now - last.at < 2500) {
            return
          }
          lastScannedRef.current = { text: decodedText, at: now }
          onScanRef.current(decodedText)
        },
        () => {
          // Ignore per-frame decode misses
        }
      )

      setCameraState("active")
    } catch {
      scannerRef.current = null
      setCameraState("denied")
      setCameraMessage(
        "Camera unavailable or permission denied. Enter the voucher code manually below."
      )
    }
  }, [cameraState, containerId])

  React.useEffect(() => {
    return () => {
      void stopCamera()
    }
  }, [stopCamera])

  return (
    <div
      className={cn(
        "relative flex flex-col items-center justify-center overflow-hidden bg-[#1A0B3B] text-white",
        variant === "desktop" ? "h-56 rounded-2xl p-4" : "h-72 px-4 py-6",
        className
      )}
    >
      {/* html5-qrcode mount container */}
      <div
        id={containerId}
        className={cn(
          "absolute inset-0 [&_video]:h-full [&_video]:w-full [&_video]:object-cover",
          cameraState !== "active" && "pointer-events-none opacity-0"
        )}
      />

      {/* Scanner Reticle Overlay */}
      <div className="pointer-events-none relative z-10 flex flex-col items-center justify-center">
        <div
          className={cn(
            "relative flex items-center justify-center",
            variant === "desktop"
              ? "size-32 rounded-2xl border-2 border-brand-yellow/90"
              : "size-44"
          )}
        >
          {variant === "mobile" && (
            <>
              <span className="absolute top-0 left-0 size-7 rounded-tl-2xl border-t-3 border-l-3 border-brand-yellow" />
              <span className="absolute top-0 right-0 size-7 rounded-tr-2xl border-t-3 border-r-3 border-brand-yellow" />
              <span className="absolute bottom-0 left-0 size-7 rounded-bl-2xl border-b-3 border-l-3 border-brand-yellow" />
              <span className="absolute right-0 bottom-0 size-7 rounded-br-2xl border-r-3 border-b-3 border-brand-yellow" />
            </>
          )}

          {/* Hunt Orange Scan Laser Line */}
          <div className="h-0.5 w-3/4 rounded-full bg-brand-orange shadow-[0_0_12px_#FF8A1F]" />
        </div>

        <p className="mt-4 max-w-xs text-center text-xs font-medium text-white/75">
          {cameraMessage ?? helperText}
        </p>
      </div>

      {/* Camera Toggle Control */}
      <button
        type="button"
        onClick={() =>
          cameraState === "active" ? void stopCamera() : void startCamera()
        }
        className="absolute top-3 right-3 z-20 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-[11px] font-semibold text-white backdrop-blur-xs transition-colors hover:bg-white/25"
      >
        {cameraState === "active" ? (
          <>
            <CameraOff className="size-3.5" />
            <span>Stop</span>
          </>
        ) : (
          <>
            <Camera className="size-3.5" />
            <span>
              {cameraState === "starting" ? "Starting..." : "Use camera"}
            </span>
          </>
        )}
      </button>
    </div>
  )
}
