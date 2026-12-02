import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { Badge } from "@/components/atoms/badge"
import { DealArtwork } from "@/components/atoms/deal-artwork"
import type { VoucherDetail } from "../types"
import { VoucherActions } from "./voucher-actions"

interface Props {
  campaign: VoucherDetail
  favorite: boolean
  onFavorite: () => void
  onShare: () => void
}
export function VoucherHero({ campaign, ...actions }: Props) {
  return (
    <section
      aria-label={`${campaign.title} artwork`}
      className="relative overflow-hidden md:rounded-2xl md:shadow-card"
    >
      <DealArtwork
        type={campaign.artwork}
        className="h-64 w-full md:h-72 lg:h-80"
      />
      <div className="absolute inset-x-4 top-5 flex items-start justify-between md:hidden">
        <Link
          href="/"
          aria-label="Back to discovery"
          className="flex size-10 items-center justify-center rounded-full bg-card/95 text-primary focus-visible:outline-2"
        >
          <ArrowLeft className="size-5" />
        </Link>
        <VoucherActions {...actions} />
      </div>
      <Badge
        variant="discount"
        className="absolute top-3 left-3 hidden rounded-lg text-base shadow-md md:inline-flex"
      >
        {campaign.discountBadge}
      </Badge>
      <Badge
        variant="live"
        className="absolute top-3 right-3 hidden uppercase md:inline-flex"
      >
        {campaign.status === "live" && (
          <span className="size-1.5 rounded-full bg-success" />
        )}
        {campaign.status === "live"
          ? "Live now"
          : campaign.status.replace("-", " ")}
      </Badge>
    </section>
  )
}
