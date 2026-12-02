import { LoaderCircle, Zap } from "lucide-react"
import { Button } from "@/components/atoms/button"
import { Card } from "@/components/atoms/card"
import { formatIdr } from "@/lib/mock-home-data"
import type { VoucherDetail } from "../types"
import { CampaignStatus } from "./campaign-status"
import { CountdownTiles } from "./countdown-tiles"
import { StockMeter } from "./stock-meter"
import { VoucherActions } from "./voucher-actions"

export interface ClaimButtonProps {
  disabled: boolean
  claiming: boolean
  claimed: boolean
  label: string
  onClaim: () => void
}
export function ClaimButton({
  disabled,
  claiming,
  claimed,
  label,
  onClaim,
}: ClaimButtonProps) {
  return (
    <Button
      variant={claimed ? "default" : "cta"}
      size="lg"
      disabled={disabled}
      onClick={onClaim}
      className="h-13 w-full text-base"
    >
      {claiming ? (
        <LoaderCircle className="animate-spin" />
      ) : (
        <Zap className="fill-current" />
      )}
      {label}
    </Button>
  )
}
interface Props {
  campaign: VoucherDetail
  seconds: number
  favorite: boolean
  onFavorite: () => void
  onShare: () => void
  claim: ClaimButtonProps
}
export function ClaimActionCard({
  campaign,
  seconds,
  claim,
  ...actions
}: Props) {
  return (
    <Card className="sticky top-24 gap-5 rounded-2xl p-5">
      <div className="flex items-center justify-between">
        <CampaignStatus status={campaign.status} />
        <VoucherActions {...actions} />
      </div>
      <div className="space-y-2">
        <p className="text-sm font-medium text-muted-foreground">
          Campaign {campaign.status === "upcoming" ? "opens" : "closes"} in
        </p>
        <CountdownTiles seconds={seconds} />
      </div>
      <StockMeter
        remaining={campaign.remaining}
        allocation={campaign.allocation}
        activityLabel={campaign.activityLabel}
      />
      <dl className="space-y-2 rounded-xl bg-secondary/35 p-3 text-sm">
        {[
          ["Discount", campaign.discountValue],
          ["Min. transaction", formatIdr(campaign.minTransaction)],
          ["Valid until", campaign.expiresLabel],
        ].map(([label, value]) => (
          <div key={label} className="flex justify-between gap-3">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="tabular-metrics text-right font-bold">{value}</dd>
          </div>
        ))}
      </dl>
      <ClaimButton {...claim} />
      <p className="text-center text-xs leading-relaxed text-muted-foreground">
        Claimed vouchers appear in My Vouchers
      </p>
    </Card>
  )
}
