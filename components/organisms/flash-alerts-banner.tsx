"use client"

import * as React from "react"
import { BellRing, Check } from "lucide-react"

import { Button } from "@/components/atoms/button"

export function FlashAlertsBanner() {
  const [enabled, setEnabled] = React.useState(false)

  return (
    <section id="alerts">
      <div className="bg-promo-gradient flex flex-col items-start justify-between gap-4 rounded-2xl px-6 py-5 text-brand-night shadow-card sm:flex-row sm:items-center">
        <div className="space-y-1">
          <h2 className="text-lg font-extrabold tracking-tight">
            Never miss a flash drop
          </h2>
          <p className="text-sm font-medium text-brand-night/85">
            Turn on alerts for your favorite merchants and get notified the
            moment a campaign opens.
          </p>
        </div>

        <Button
          type="button"
          variant={enabled ? "success" : "default"}
          onClick={() => setEnabled((prev) => !prev)}
          className="shrink-0"
        >
          {enabled ? (
            <>
              <Check className="size-4" />
              Alerts enabled
            </>
          ) : (
            <>
              <BellRing className="size-4" />
              Enable alerts
            </>
          )}
        </Button>
      </div>
    </section>
  )
}
