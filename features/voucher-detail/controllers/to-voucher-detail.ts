import type { Campaign } from "../types/api"
import type { VoucherDetail } from "../types"

const timeFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Jakarta",
  hour: "2-digit",
  minute: "2-digit",
})
const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Jakarta",
  day: "2-digit",
  month: "short",
  year: "numeric",
})

export function toVoucherDetail(campaign: Campaign): VoucherDetail {
  const initials = campaign.merchantName
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
  const artworkByMerchant = {
    "M-01": "pizza",
    "M-02": "coffee",
    "M-03": "sushi",
    "M-04": "sneaker",
    "M-05": "skincare",
    "M-06": "salad",
    "M-07": "burger",
    "M-08": "boba",
  } as const
  const artwork =
    artworkByMerchant[campaign.merchantId as keyof typeof artworkByMerchant] ??
    "pizza"
  return {
    id: campaign.id,
    merchantId: campaign.merchantId,
    merchantName: campaign.merchantName,
    merchantInitials: initials,
    merchantTone: "purple",
    title: campaign.title,
    category: campaign.category,
    discountBadge: campaign.benefitLabel,
    discountValue: campaign.benefitLabel,
    status: campaign.state,
    minTransaction: campaign.minTransaction,
    remaining: campaign.remaining,
    allocation: campaign.allocation,
    timeLabel: `${timeFormatter.format(campaign.endsAt)} WIB`,
    artwork,
    section: "flash",
    campaignPeriod: `${dateFormatter.format(campaign.startsAt)}, ${timeFormatter.format(campaign.startsAt)} – ${timeFormatter.format(campaign.endsAt)} WIB`,
    expiresLabel: `${dateFormatter.format(campaign.expiresAt)}, ${timeFormatter.format(campaign.expiresAt)} WIB`,
    cuisine: campaign.category.replaceAll("_", " "),
    openingHours: "Not provided",
    outlets: `${campaign.outletIds.length} participating outlet(s)`,
    rating: "",
    reviews: "Not provided",
    terms: [
      ...new Set(
        [campaign.benefitConditions, ...campaign.terms].filter(Boolean)
      ),
    ],
    initialSeconds: 0,
  }
}
