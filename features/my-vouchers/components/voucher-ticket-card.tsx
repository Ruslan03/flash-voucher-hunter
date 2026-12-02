"use client"

import { QrCode } from "lucide-react"

import { Badge } from "@/components/atoms/badge"
import { Button } from "@/components/atoms/button"
import { DealArtwork } from "@/components/atoms/deal-artwork"
import { MerchantAvatar } from "@/components/atoms/merchant-avatar"
import { cn } from "@/lib/utils"
import type { MyVoucherItem } from "../types"

interface VoucherTicketCardProps {
  voucher: MyVoucherItem
  onShowQr: (voucherId: string) => void
}

export function VoucherTicketCard({
  voucher,
  onShowQr,
}: VoucherTicketCardProps) {
  const isActive = voucher.status === "active"

  return (
    <article className="relative overflow-hidden rounded-2xl border border-border bg-card shadow-card">
      {/* Top Half */}
      <div className="flex items-start gap-3 p-4">
        <div className="relative h-14 w-18 shrink-0 overflow-hidden rounded-xl">
          <DealArtwork type={voucher.artwork} className="size-full" />
        </div>

        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-1.5">
              <MerchantAvatar
                initials={voucher.merchantInitials}
                tone={voucher.merchantTone}
                size="sm"
              />
              <span className="truncate text-xs font-medium text-muted-foreground">
                {voucher.merchantName}
              </span>
            </div>
            <Badge variant={voucher.status} className="shrink-0 text-[10px] uppercase">
              {voucher.apiStatus}
            </Badge>
          </div>

          <h3 className="line-clamp-2 text-sm font-bold leading-snug text-foreground">
            {voucher.campaignTitle}
          </h3>
        </div>
      </div>

      {/* Ticket Perforation Divider */}
      <div className="relative flex items-center px-4">
        <span
          aria-hidden="true"
          className="absolute -left-2.5 size-5 rounded-full border border-border bg-background"
        />
        <div className="w-full border-t border-dashed border-border" />
        <span
          aria-hidden="true"
          className="absolute -right-2.5 size-5 rounded-full border border-border bg-background"
        />
      </div>

      {/* Bottom Half */}
      <div className="flex items-center justify-between gap-3 px-4 py-3.5">
        <div className="min-w-0">
          <p className="text-[11px] font-medium text-muted-foreground">
            {isActive
              ? "Expires"
              : voucher.status === "redeemed"
                ? "Status"
                : "Expired"}
          </p>
          <p
            className={cn(
              "tabular-metrics truncate text-xs font-bold",
              isActive ? "text-brand-orange" : "text-muted-foreground"
            )}
          >
            {isActive ? voucher.expiresAtShort : voucher.timestampRowLabel}
          </p>
        </div>

        <Button
          type="button"
          size="sm"
          variant={isActive ? "default" : "secondary"}
          onClick={() => onShowQr(voucher.id)}
          className="shrink-0 rounded-xl px-4"
        >
          <QrCode className="size-3.5" />
          <span>{isActive ? "Show QR" : "Details"}</span>
        </Button>
      </div>
    </article>
  )
}
