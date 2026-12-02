"use client"

import * as React from "react"
import { Check, Copy } from "lucide-react"
import { QRCodeSVG } from "qrcode.react"

import { Badge } from "@/components/atoms/badge"
import { MerchantAvatar } from "@/components/atoms/merchant-avatar"
import { formatIdr } from "@/lib/mock-home-data"
import type { CampaignDto } from "@/lib/server/v1/types"
import { cn } from "@/lib/utils"
import type { MyVoucherItem } from "../types"

interface VoucherQrPanelProps {
  voucher: MyVoucherItem | null
  campaignDetail: CampaignDto | null
  isLoadingDetail?: boolean
}

export function VoucherQrPanel({
  voucher,
  campaignDetail,
  isLoadingDetail = false,
}: VoucherQrPanelProps) {
  const [copiedId, setCopiedId] = React.useState<string | null>(null)

  if (!voucher) {
    return (
      <div className="sticky top-24 flex min-h-104 flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-card p-8 text-center">
        <p className="text-sm font-semibold text-foreground">
          Select a voucher to preview QR
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Click any claimed voucher on the left to view its QR code and details.
        </p>
      </div>
    )
  }

  const isActive = voucher.status === "active"
  const discountLabel =
    campaignDetail?.benefit.label ?? (isLoadingDetail ? "Loading..." : "—")
  const minTxLabel =
    campaignDetail !== null
      ? formatIdr(campaignDetail.minTransactionIdr)
      : isLoadingDetail
        ? "Loading..."
        : "—"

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
    <aside className="sticky top-24 overflow-hidden rounded-3xl border border-border bg-white text-[#1A1033] shadow-elevated">
      {/* Deep Purple Header Band */}
      <div className="bg-hero-gradient px-6 py-5 text-white">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-2">
            <div className="flex items-center gap-2">
              <MerchantAvatar
                initials={voucher.merchantInitials}
                tone={voucher.merchantTone}
                size="sm"
              />
              <span className="truncate text-xs font-medium text-white/85">
                {voucher.merchantName}
              </span>
            </div>
            <h2 className="text-lg font-extrabold leading-snug text-white">
              {voucher.campaignTitle}
            </h2>
          </div>

          <Badge
            variant={voucher.status}
            className="shrink-0 uppercase shadow-xs"
          >
            {voucher.apiStatus}
          </Badge>
        </div>
      </div>

      {/* Pure-White High-Contrast QR Surface (Dark-Mode Safe) */}
      <div className="flex flex-col items-center px-6 py-6">
        <div className="relative flex items-center justify-center rounded-2xl border border-dashed border-[#D8D3E8] bg-white p-5">
          <div className={cn(!isActive && "opacity-20 grayscale")}>
            <QRCodeSVG
              value={voucher.qrValue}
              size={188}
              bgColor="#FFFFFF"
              fgColor="#2A0F66"
              level="M"
            />
          </div>

          {!isActive && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <span
                className={cn(
                  "rounded-xl border-2 px-4 py-1.5 text-sm font-extrabold tracking-widest uppercase shadow-xs",
                  voucher.status === "redeemed"
                    ? "border-[#5B21B6] bg-[#F5F3FF]/95 text-[#5B21B6]"
                    : "border-[#6B7280] bg-[#F3F4F6]/95 text-[#4B5563]"
                )}
              >
                {voucher.apiStatus}
              </span>
            </div>
          )}
        </div>

        {/* Readable Monospace Code + Copy */}
        <button
          type="button"
          onClick={handleCopy}
          title="Copy voucher ID"
          className="mt-5 inline-flex items-center gap-2 rounded-lg px-3 py-1 font-mono text-base font-bold tracking-[0.18em] text-[#1A1033] transition-colors hover:bg-[#F3F1FA]"
        >
          <span>{voucher.qrValue}</span>
          {copied ? (
            <Check className="size-4 text-[#16A34A]" />
          ) : (
            <Copy className="size-3.5 text-[#6E6784]" />
          )}
        </button>

        <p className="mt-1 text-center text-xs text-[#6E6784]">
          {isActive
            ? "Show this QR code to the cashier before payment"
            : voucher.status === "redeemed"
              ? "This voucher has already been redeemed and cannot be scanned again."
              : "This voucher has expired and is no longer valid."}
        </p>

        {/* Metadata Summary Rows */}
        <dl className="mt-6 w-full space-y-2.5 rounded-2xl bg-[#F7F6FB] p-4 text-xs">
          <div className="flex items-center justify-between gap-2">
            <dt className="text-[#6E6784]">Expires</dt>
            <dd
              className={cn(
                "tabular-metrics font-bold",
                isActive ? "text-[#F05A1F]" : "text-[#4B5563]"
              )}
            >
              {voucher.expiresAtShort}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-[#6E6784]">Discount</dt>
            <dd className="font-bold text-[#1A1033]">{discountLabel}</dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-[#6E6784]">Min. transaction</dt>
            <dd className="tabular-metrics font-bold text-[#1A1033]">
              {minTxLabel}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-[#6E6784]">Claimed</dt>
            <dd className="tabular-metrics font-bold text-[#1A1033]">
              {voucher.claimedAtLabel}
            </dd>
          </div>
        </dl>
      </div>
    </aside>
  )
}
