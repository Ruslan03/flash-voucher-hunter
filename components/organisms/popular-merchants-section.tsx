"use client"

import { ArrowRight } from "lucide-react"

import { MerchantTile } from "@/components/molecules/merchant-tile"
import type { MockMerchant } from "@/lib/mock-home-data"

interface PopularMerchantsSectionProps {
  merchants: MockMerchant[]
  selectedMerchantName: string | null
  onSelectMerchant: (merchantName: string) => void
  onViewAll?: () => void
}

export function PopularMerchantsSection({
  merchants,
  selectedMerchantName,
  onSelectMerchant,
  onViewAll,
}: PopularMerchantsSectionProps) {
  return (
    <section id="popular-merchants" className="space-y-4">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold tracking-tight text-foreground md:text-xl">
            Popular merchants
          </h2>
          <p className="hidden text-xs text-muted-foreground md:block">
            Trusted by 12,000+ hunters this month
          </p>
        </div>

        <button
          type="button"
          onClick={onViewAll}
          className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline md:text-sm"
        >
          <span className="md:hidden">See all</span>
          <span className="hidden md:inline">View all merchants</span>
          <ArrowRight className="hidden size-4 md:inline" />
        </button>
      </div>

      {/* Responsive: Horizontal circular row on mobile, 6-col tile grid on desktop */}
      <div className="flex gap-4 overflow-x-auto pb-1 [scrollbar-width:none] md:grid md:grid-cols-3 md:gap-4 md:overflow-visible lg:grid-cols-6 [&::-webkit-scrollbar]:hidden">
        {merchants.map((merchant) => (
          <div key={merchant.id} className="shrink-0 md:shrink">
            <MerchantTile
              merchant={merchant}
              selected={selectedMerchantName === merchant.name}
              onSelect={onSelectMerchant}
            />
          </div>
        ))}
      </div>
    </section>
  )
}
