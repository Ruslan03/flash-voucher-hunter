import type { MockCampaign } from "@/lib/mock-home-data"

export type CampaignState = "live" | "upcoming" | "ended" | "sold-out"
export interface VoucherDetail extends Omit<MockCampaign, "status"> {
  status: CampaignState
  discountValue: string
  campaignPeriod: string
  expiresLabel: string
  cuisine: string
  openingHours: string
  outlets: string
  rating: string
  reviews: string
  terms: string[]
  initialSeconds: number
  activityLabel?: string
}
