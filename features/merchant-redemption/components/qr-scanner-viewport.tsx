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
  const readerId = React.useId().replace(/[^a-zA-Z0-9_-]/g, "")
  const containerId = `fvh-qr-reader-${readerId}`
  const wrapperRef = React.useRef<HTMLDivElement | null>(null)
  const onScanRef = React.useRef(onScan)
  const lastScannedRef = React.useRef<{ text: string; at: number } | null>(null)
  const isStartingRef = React.useRef(false)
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
    isStartingRef.current = false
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
    if (isStartingRef.current || scannerRef.current) {
      return
    }
    const el = wrapperRef.current
    if (!el || el.offsetParent === null) {
      return
    }

    isStartingRef.current = true
    setCameraState("starting")
    setCameraMessage(null)

    try {
      const { Html5Qrcode } = await import("html5-qrcode")

      const config = {
        fps: 10,
        qrbox: (viewfinderWidth: number, viewfinderHeight: number) => {
          const minEdge = Math.min(viewfinderWidth, viewfinderHeight)
          const size = Math.max(120, Math.floor(minEdge * 0.72))
          return { width: size, height: size }
        },
      }

      const onSuccess = (decodedText: string) => {
        const now = Date.now()
        const last = lastScannedRef.current
        if (last && last.text === decodedText && now - last.at < 2500) {
          return
        }
        lastScannedRef.current = { text: decodedText, at: now }
        onScanRef.current(decodedText)
      }

      const onError = () => {
        // Ignore per-frame decode misses
      }

      const candidates: Array<string | { facingMode: string }> = []
      try {
        const cameras = await Html5Qrcode.getCameras()
        if (cameras.length > 0) {
          const preferred =
            cameras.find((c) => /back|rear|environment/i.test(c.label)) ??
            cameras[0]
          candidates.push(preferred.id)
        }
      } catch {
        // Fallback to facingMode constraints below
      }
      candidates.push({ facingMode: "environment" }, { facingMode: "user" })

      let started = false
      let lastError: unknown = null

      for (const source of candidates) {
        const scanner = new Html5Qrcode(containerId, { verbose: false })
        try {
          await scanner.start(source, config, onSuccess, onError)
          scannerRef.current = scanner
          started = true
          break
        } catch (err) {
          lastError = err
          try {
            scanner.clear()
          } catch {
            // Ignore cleanup failure
          }
        }
      }

      if (!started) {
        throw lastError ?? new Error("Unable to start camera")
      }

      isStartingRef.current = false
      setCameraState("active")
    } catch (err) {
      isStartingRef.current = false
      scannerRef.current = null
      setCameraState("denied")
      const detail =
        err instanceof Error && err.message ? ` (${err.message})` : ""
      setCameraMessage(
        `Camera could not be opened${detail}. Enter the voucher code manually below.`
      )
    }
  }, [containerId])

  React.useEffect(() => {
    const timer = window.setTimeout(() => {
      void startCamera()
    }, 150)

    return () => {
      window.clearTimeout(timer)
      void stopCamera()
    }
  }, [startCamera, stopCamera])

  return (
    <div
      ref={wrapperRef}
      className={cn(
        "relative flex items-center justify-center overflow-hidden bg-[#1A0B3B] text-white",
        variant === "desktop" ? "h-64 rounded-2xl" : "h-80 w-full",
        className
      )}
    >
      {/* Dedicated absolute wrapper so html5-qrcode's inline `position: relative` never breaks layout */}
      <div
        className={cn(
          "pointer-events-none absolute inset-0 h-full w-full overflow-hidden transition-opacity duration-200",
          cameraState === "active" ? "opacity-100" : "opacity-0"
        )}
      >
        <div
          id={containerId}
          className="!h-full !w-full [&>#qr-shaded-region]:!hidden [&>div]:!h-full [&>div]:!w-full [&_canvas]:!hidden [&_video]:!h-full [&_video]:!w-full [&_video]:!max-w-none [&_video]:!object-cover"
        />
        {/* Subtle vignette so reticle and label stay high-contrast over live video */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-black/10 to-black/50" />
      </div>

      {/* Centered Scanner Reticle Overlay */}
      <div className="pointer-events-none relative z-10 flex flex-col items-center justify-center px-4">
        <div
          className={cn(
            "relative flex items-center justify-center",
            variant === "desktop"
              ? "size-36 rounded-2xl border-2 border-brand-yellow shadow-[0_0_0_1px_rgba(0,0,0,0.2)]"
              : "size-48"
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

        <p className="mt-4 max-w-xs rounded-full bg-black/45 px-3.5 py-1 text-center text-xs font-medium text-white/95 backdrop-blur-xs">
          {cameraMessage ?? helperText}
        </p>
      </div>

      {/* Camera Toggle Control */}
      <button
        type="button"
        onClick={() =>
          cameraState === "active" ? void stopCamera() : void startCamera()
        }
        className="absolute top-3 right-3 z-20 inline-flex items-center gap-1.5 rounded-full bg-black/50 px-3 py-1.5 text-[11px] font-semibold text-white backdrop-blur-xs transition-colors hover:bg-black/70"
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
