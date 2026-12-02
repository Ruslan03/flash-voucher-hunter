import { Card } from "@/components/atoms/card"
import { formatIdr } from "@/lib/mock-home-data"
import type { VoucherDetail } from "../types"

export function PromotionDetails({ campaign }: { campaign: VoucherDetail }) {
  const items = [
    ["Discount value", campaign.discountValue],
    ["Minimum transaction", formatIdr(campaign.minTransaction)],
    ["Campaign period", campaign.campaignPeriod],
    ["Voucher valid until", campaign.expiresLabel],
  ]
  return (
    <Card className="overflow-hidden rounded-2xl">
      <h2 className="border-b px-4 py-3 text-base">Promotion details</h2>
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
    </Card>
  )
}

export function MobilePromotionSummary({
  campaign,
}: {
  campaign: VoucherDetail
}) {
  return (
    <dl className="grid grid-cols-2 gap-2 md:hidden">
      {[
        ["Min. transaction", formatIdr(campaign.minTransaction)],
        ["Valid until", campaign.expiresLabel],
      ].map(([label, value]) => (
        <div key={label} className="rounded-2xl bg-secondary/40 p-3">
          <dt className="text-xs text-muted-foreground">{label}</dt>
          <dd className="tabular-metrics mt-1 text-sm font-bold">{value}</dd>
        </div>
      ))}
    </dl>
  )
}
