import { MerchantAvatar } from "@/components/atoms/merchant-avatar"
import type { VoucherDetail } from "../types"

export function MerchantSummaryCard({
  campaign,
  id = "merchant-details",
}: {
  campaign: VoucherDetail
  id?: string
}) {
  const items = [
    ["Cuisine", campaign.cuisine],
    ["Opening hours", campaign.openingHours],
    ["Outlets", campaign.outlets],
    ["Rating", `${campaign.rating} · ${campaign.reviews}`],
  ]
  return (
    <section
      id={id}
      className="scroll-mt-24 rounded-2xl bg-secondary/40 p-3 md:border md:bg-card md:p-0 md:shadow-card"
    >
      <div className="flex items-center gap-3 md:hidden">
        <MerchantAvatar
          initials={campaign.merchantInitials}
          tone={campaign.merchantTone}
          shape="square"
        />
        <div className="min-w-0 flex-1">
          <h2 className="text-sm">{campaign.merchantName}</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            {campaign.cuisine} · Open {campaign.openingHours}
          </p>
        </div>
        <a
          href={`#${id}-information`}
          className="text-sm font-bold text-primary"
        >
          View
        </a>
      </div>
      <details id={`${id}-information`} className="mt-3 md:hidden">
        <summary className="cursor-pointer text-xs font-semibold text-primary">
          Merchant information
        </summary>
        <dl className="mt-3 space-y-2">
          {items.map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs text-muted-foreground">{label}</dt>
              <dd className="text-sm font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
      </details>
      <div className="hidden md:block">
        <h2 className="border-b px-4 py-3 text-base">About the merchant</h2>
        <dl className="grid grid-cols-2">
          {items.map(([label, value], i) => (
            <div key={label} className={`px-4 py-3 ${i > 1 ? "border-t" : ""}`}>
              <dt className="text-xs text-muted-foreground">{label}</dt>
              <dd className="tabular-metrics mt-0.5 text-sm font-bold">
                {value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
