"use client"

import * as React from "react"
import { Check, ChevronLeft, Copy, Info } from "lucide-react"
import { QRCodeSVG } from "qrcode.react"

import { Badge } from "@/components/atoms/badge"
import { Button } from "@/components/atoms/button"
import { MerchantAvatar } from "@/components/atoms/merchant-avatar"
import { formatIdr } from "@/lib/mock-home-data"
import type { CampaignDto } from "@/lib/server/v1/types"
import { cn } from "@/lib/utils"
import type { MyVoucherItem } from "../types"

interface VoucherQrModalProps {
  open: boolean
  voucher: MyVoucherItem | null
  campaignDetail: CampaignDto | null
  onClose: () => void
}

export function VoucherQrModal({
  open,
  voucher,
  campaignDetail,
  onClose,
}: VoucherQrModalProps) {
  const [copiedId, setCopiedId] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (!open) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose()
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [open, onClose])

  if (!open || !voucher) {
    return null
  }

  const isActive = voucher.status === "active"
  const discountLabel = campaignDetail?.benefit.label ?? "—"
  const minTxLabel =
    campaignDetail !== null ? formatIdr(campaignDetail.minTransactionIdr) : "—"

  const copied = copiedId === voucher.id

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(voucher.qrValue)
      const currentId = voucher.id
      setCopiedId(currentId)
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === currentId ? null : prev))
      }, 1800)
    } catch {
      // Clipboard unavailable
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Voucher QR presentation"
      className="fixed inset-0 z-50 flex min-h-svh flex-col justify-between bg-hero-gradient px-4 pt-4 pb-6 text-white md:hidden"
    >
      {/* Top Bar (B4) */}
      <div className="relative flex items-center justify-center py-1">
        <button
          type="button"
          onClick={onClose}
          aria-label="Back to My Vouchers"
          className="absolute left-0 flex size-10 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-xs transition-colors hover:bg-white/25"
        >
          <ChevronLeft className="size-5" />
        </button>
        <h2 className="text-base font-bold tracking-tight text-white">
          Voucher QR
        </h2>
      </div>

      {/* Pure White Ticket Card (Dark-Mode Safe) */}
      <div className="mx-auto my-auto w-full max-w-sm">
        <div className="overflow-hidden rounded-3xl bg-white p-5 text-[#1A1033] shadow-elevated">
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <MerchantAvatar
                initials={voucher.merchantInitials}
                tone={voucher.merchantTone}
                size="sm"
              />
              <span className="truncate text-xs font-semibold text-[#5E5774]">
                {voucher.merchantName}
              </span>
            </div>
            <Badge variant={voucher.status} className="uppercase">
              {voucher.apiStatus}
            </Badge>
          </div>

          <h3 className="mt-2.5 text-lg font-extrabold leading-snug text-[#1A1033]">
            {voucher.campaignTitle}
          </h3>

          {/* High-Contrast QR Box */}
          <div className="relative mt-5 flex items-center justify-center rounded-2xl border border-dashed border-[#D8D3E8] bg-white p-5">
            <div className={cn(!isActive && "opacity-20 grayscale")}>
              <QRCodeSVG
                value={voucher.qrValue}
                size={200}
                bgColor="#FFFFFF"
                fgColor="#2A0F66"
                level="M"
              />
            </div>

            {!isActive && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <span className="rounded-xl border-2 border-[#5B21B6] bg-white/95 px-4 py-1.5 text-sm font-extrabold tracking-widest text-[#5B21B6] uppercase">
                  {voucher.apiStatus}
                </span>
              </div>
            )}
          </div>

          {/* Readable Code */}
          <div className="mt-4 flex justify-center">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-2 rounded-lg px-3 py-1 font-mono text-lg font-bold tracking-widest text-[#1A1033] active:bg-[#F3F1FA]"
            >
              <span>{voucher.qrValue}</span>
              {copied ? (
                <Check className="size-4 text-[#16A34A]" />
              ) : (
                <Copy className="size-4 text-[#6E6784]" />
              )}
            </button>
          </div>

          {/* Dashed Divider + 3 Metadata Columns */}
          <div className="mt-5 border-t border-dashed border-[#E2DDEF] pt-4">
            <dl className="grid grid-cols-3 gap-2 text-center">
              <div>
                <dt className="text-[11px] font-medium text-[#6E6784]">
                  Expires
                </dt>
                <dd
                  className={cn(
                    "tabular-metrics mt-0.5 text-xs font-bold",
                    isActive ? "text-[#F05A1F]" : "text-[#4B5563]"
                  )}
                >
                  {voucher.expiresAtShort}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-medium text-[#6E6784]">
                  Discount
                </dt>
                <dd className="mt-0.5 text-xs font-bold text-[#1A1033]">
                  {discountLabel}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-medium text-[#6E6784]">
                  Min. tx
                </dt>
                <dd className="tabular-metrics mt-0.5 text-xs font-bold text-[#1A1033]">
                  {minTxLabel}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Helper Note */}
        <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-xs text-white/80">
          <Info className="size-3.5 shrink-0" />
          <span>
            {isActive
              ? "Show this QR to the cashier before payment"
              : "This voucher is no longer eligible for redemption"}
          </span>
        </p>
      </div>

      {/* Sticky Bottom Flash Yellow Done Button */}
      <div className="mx-auto w-full max-w-sm">
        <Button
          type="button"
          variant="cta"
          size="lg"
          onClick={onClose}
          className="w-full"
        >
          Done
        </Button>
      </div>
    </div>
  )
}
