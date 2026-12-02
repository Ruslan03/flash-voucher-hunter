"use client"

import { ArrowRight, Flame } from "lucide-react"

import { Badge } from "@/components/atoms/badge"
import { Button } from "@/components/atoms/button"
import { VoucherDealCard } from "@/components/organisms/voucher-deal-card"
import type { MockCampaign } from "@/lib/mock-home-data"

interface FlashDealsSectionProps {
  campaigns: MockCampaign[]
  claimedIds: Set<string>
  activeFilterLabel?: string | null
  onResetFilters?: () => void
  onSelectCampaign?: (campaign: MockCampaign) => void
}

export function FlashDealsSection({
  campaigns,
  claimedIds,
  activeFilterLabel,
  onResetFilters,
  onSelectCampaign,
}: FlashDealsSectionProps) {
  return (
    <section id="flash-deals" className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <h2 className="text-lg font-extrabold tracking-tight text-foreground md:text-xl">
            <span className="md:hidden">Flash deals</span>
            <span className="hidden md:inline">Flash deals ending soon</span>
          </h2>
          <Badge
            variant="highlight"
            className="hidden px-2.5 py-0.5 text-[11px] uppercase md:inline-flex"
          >
            <Flame className="size-3" />
            HOT
          </Badge>
          {activeFilterLabel && (
            <Badge variant="soft" className="text-xs">
              {activeFilterLabel}
            </Badge>
          )}
        </div>

        <button
          type="button"
          onClick={onResetFilters}
          className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline md:text-sm"
        >
          <span className="md:hidden">See all</span>
          <span className="hidden md:inline">See all deals</span>
          <ArrowRight className="hidden size-4 md:inline" />
        </button>
      </div>

      {campaigns.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border bg-card p-8 text-center">
          <p className="text-sm font-semibold text-foreground">
            No flash deals match your current filter.
          </p>
          {onResetFilters && (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={onResetFilters}
            >
              Clear filters
            </Button>
          )}
        </div>
      ) : (
        <>
          {/* Mobile Horizontal Strip (B1) */}
          <div className="flex gap-3 overflow-x-auto pb-2 [scrollbar-width:none] md:hidden [&::-webkit-scrollbar]:hidden">
            {campaigns.map((campaign) => (
              <VoucherDealCard
                key={campaign.id}
                campaign={campaign}
                compact
                claimed={claimedIds.has(campaign.id)}
                onSelect={onSelectCampaign}
                className="w-56 shrink-0"
              />
            ))}
          </div>

          {/* Desktop 4-Column Grid (A1) */}
          <div className="hidden grid-cols-2 gap-5 md:grid lg:grid-cols-4">
            {campaigns.map((campaign) => (
              <VoucherDealCard
                key={campaign.id}
                campaign={campaign}
                claimed={claimedIds.has(campaign.id)}
                onSelect={onSelectCampaign}
              />
            ))}
          </div>
        </>
      )}
    </section>
  )
}
