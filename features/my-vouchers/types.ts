import type { DealArtworkType, MerchantTone } from "@/lib/mock-home-data"
import type { VoucherStatus } from "@/lib/server/v1/types"

export type MyVoucherTab = "active" | "redeemed" | "expired"

export interface VoucherTabCounts {
  active: number
  redeemed: number
  expired: number
}

export interface MyVoucherItem {
  id: string
  qrValue: string
  campaignId: string
  campaignTitle: string
  merchantName: string
  merchantInitials: string
  merchantTone: MerchantTone
  artwork: DealArtworkType
  status: MyVoucherTab
  apiStatus: VoucherStatus
  claimedAt: string
  claimedAtLabel: string
  expiresAt: string
  expiresAtShort: string
  timestampRowLabel: string
  redeemedAt: string | null
}
