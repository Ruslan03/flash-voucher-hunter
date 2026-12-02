"use client"

import { Badge } from "@/components/atoms/badge"
import { DealArtwork } from "@/components/atoms/deal-artwork"
import { MerchantAvatar } from "@/components/atoms/merchant-avatar"
import { cn } from "@/lib/utils"
import type { MyVoucherItem } from "../types"

interface VoucherWalletItemProps {
  voucher: MyVoucherItem
  isSelected: boolean
  onSelect: (voucherId: string) => void
}

export function VoucherWalletItem({
  voucher,
  isSelected,
  onSelect,
}: VoucherWalletItemProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(voucher.id)}
      aria-pressed={isSelected}
      className={cn(
        "group flex w-full items-center gap-4 rounded-2xl border bg-card p-3.5 text-left transition-all focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
        isSelected
          ? "border-2 border-primary ring-2 ring-primary/15 shadow-card"
          : "border-border shadow-xs hover:border-primary/40 hover:shadow-card"
      )}
    >
      <div className="relative size-18 shrink-0 overflow-hidden rounded-xl">
        <DealArtwork type={voucher.artwork} className="size-full" />
      </div>

      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex items-center gap-2">
          <MerchantAvatar
            initials={voucher.merchantInitials}
            tone={voucher.merchantTone}
            size="sm"
          />
          <span className="truncate text-xs font-medium text-muted-foreground">
            {voucher.merchantName}
          </span>
        </div>

        <p className="truncate text-sm font-bold text-foreground md:text-[15px]">
          {voucher.campaignTitle}
        </p>

        <p className="text-xs text-muted-foreground">
          {voucher.timestampRowLabel}
        </p>
      </div>

      <Badge variant={voucher.status} className="shrink-0 uppercase">
        {voucher.apiStatus}
      </Badge>
    </button>
  )
}
