"use client"

import { Badge } from "@/components/atoms/badge"
import { Card } from "@/components/atoms/card"
import { DealArtwork } from "@/components/atoms/deal-artwork"
import { MerchantAvatar } from "@/components/atoms/merchant-avatar"
import { AvailabilityMeter } from "@/components/molecules/availability-meter"
import { formatIdr, type MockCampaign } from "@/lib/mock-home-data"
import { cn } from "@/lib/utils"

interface VoucherDealCardProps {
  campaign: MockCampaign
  compact?: boolean
  claimed?: boolean
  onSelect?: (campaign: MockCampaign) => void
  className?: string
}

export function VoucherDealCard({
  campaign,
  compact = false,
  claimed = false,
  onSelect,
  className,
}: VoucherDealCardProps) {
  return (
    <Card
      className={cn(
        "group overflow-hidden rounded-2xl transition-all hover:shadow-card-hover",
        className
      )}
    >
      <button
        type="button"
        onClick={() => onSelect?.(campaign)}
        className="flex h-full w-full flex-col text-left focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        <div className="relative">
          <DealArtwork
            type={campaign.artwork}
            compact={compact}
            className={compact ? "h-28 w-full" : "h-36 w-full"}
          />
          <Badge
            variant="discount"
            className="absolute top-3 left-3 rounded-lg px-2.5 py-0.5 text-[11px] uppercase shadow-xs"
          >
            {campaign.discountBadge}
          </Badge>
          <Badge
            variant={campaign.status === "live" ? "live" : "upcoming"}
            className="absolute top-3 right-3 px-2.5 py-0.5 text-[10px] uppercase"
          >
            <span
              className={cn(
                "size-1.5 rounded-full",
                campaign.status === "live" ? "bg-success" : "bg-brand-yellow"
              )}
            />
            {campaign.status === "live" ? "LIVE" : "UPCOMING"}
          </Badge>
        </div>

        <div className="flex flex-1 flex-col justify-between gap-3 p-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-1.5">
                <MerchantAvatar
                  initials={campaign.merchantInitials}
                  tone={campaign.merchantTone}
                  size="xs"
                  shape="square"
                />
                <span className="truncate text-xs font-semibold text-muted-foreground">
                  {campaign.merchantName}
                </span>
              </div>
              {claimed && (
                <Badge variant="active" className="px-2 py-0 text-[10px]">
                  CLAIMED
                </Badge>
              )}
            </div>

            <h3 className="line-clamp-2 text-sm leading-snug font-bold text-foreground group-hover:text-primary">
              {campaign.title}
            </h3>

            <p className="text-xs text-muted-foreground">
              Min. transaction {formatIdr(campaign.minTransaction)}
            </p>
          </div>

          <AvailabilityMeter
            remaining={campaign.remaining}
            allocation={campaign.allocation}
            timeLabel={
              compact
                ? campaign.timeLabel.replace("Ends ", "").replace(" WIB", "")
                : campaign.timeLabel
            }
            compact={compact}
          />
        </div>
      </button>
    </Card>
  )
}
