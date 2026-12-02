"use client"

import { Badge } from "@/components/atoms/badge"
import { Card } from "@/components/atoms/card"
import { MerchantAvatar } from "@/components/atoms/merchant-avatar"
import type { MockMerchant } from "@/lib/mock-home-data"
import { cn } from "@/lib/utils"

interface MerchantTileProps {
  merchant: MockMerchant
  selected?: boolean
  onSelect?: (merchantName: string) => void
}

export function MerchantTile({
  merchant,
  selected = false,
  onSelect,
}: MerchantTileProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect?.(merchant.name)}
      className="group w-full text-left focus-visible:outline-none"
    >
      {/* Desktop Tile Card */}
      <Card
        className={cn(
          "hidden flex-col items-center p-5 text-center transition-all group-focus-visible:ring-2 group-focus-visible:ring-ring md:flex",
          selected
            ? "border-primary ring-2 ring-primary/20"
            : "hover:shadow-card-hover"
        )}
      >
        <MerchantAvatar
          initials={merchant.initials}
          tone={merchant.tone}
          size="lg"
        />
        <p className="mt-3 text-sm font-bold text-foreground">
          {merchant.name}
        </p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {merchant.category}
        </p>
        <Badge variant="soft" className="mt-3 px-2.5 py-0.5 text-[11px]">
          {merchant.activeOffers} active offers
        </Badge>
      </Card>

      {/* Mobile Compact Circular Merchant Item */}
      <div className="flex flex-col items-center gap-1.5 text-center md:hidden">
        <div
          className={cn(
            "rounded-full p-0.5 transition-all",
            selected && "ring-2 ring-primary"
          )}
        >
          <MerchantAvatar
            initials={merchant.initials}
            tone={merchant.tone}
            size="lg"
          />
        </div>
        <span className="max-w-16 text-[11px] leading-tight font-semibold text-foreground">
          {merchant.name}
        </span>
      </div>
    </button>
  )
}
