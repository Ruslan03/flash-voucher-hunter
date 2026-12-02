"use client"

import * as React from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"

import { Button } from "@/components/atoms/button"
import { VoucherDealCard } from "@/components/organisms/voucher-deal-card"
import type { MockCampaign } from "@/lib/mock-home-data"

interface RecommendedVouchersSectionProps {
  campaigns: MockCampaign[]
  claimedIds: Set<string>
  onSelectCampaign?: (campaign: MockCampaign) => void
}

export function RecommendedVouchersSection({
  campaigns,
  claimedIds,
  onSelectCampaign,
}: RecommendedVouchersSectionProps) {
  const [offset, setOffset] = React.useState(0)

  const ordered = React.useMemo(() => {
    if (campaigns.length <= 1) return campaigns
    const shift = ((offset % campaigns.length) + campaigns.length) % campaigns.length
    return [...campaigns.slice(shift), ...campaigns.slice(0, shift)]
  }, [campaigns, offset])

  if (campaigns.length === 0) {
    return null
  }

  return (
    <section id="recommended" className="space-y-4">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold tracking-tight text-foreground md:text-xl">
            Recommended vouchers for you
          </h2>
          <p className="text-xs text-muted-foreground">
            Based on your recent claims and favorite merchants
          </p>
        </div>

        <div className="hidden items-center gap-2 md:flex">
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            aria-label="Previous recommendations"
            onClick={() => setOffset((prev) => prev - 1)}
            className="rounded-full"
          >
            <ChevronLeft className="size-4" />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            aria-label="Next recommendations"
            onClick={() => setOffset((prev) => prev + 1)}
            className="rounded-full"
          >
            <ChevronRight className="size-4" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
        {ordered.map((campaign) => (
          <VoucherDealCard
            key={campaign.id}
            campaign={campaign}
            claimed={claimedIds.has(campaign.id)}
            onSelect={onSelectCampaign}
          />
        ))}
      </div>
    </section>
  )
}
