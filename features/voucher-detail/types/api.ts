export type CampaignState = "live" | "upcoming" | "sold-out" | "ended"

export interface Campaign {
  id: string
  merchantId: string
  merchantName: string
  category: string
  title: string
  benefitLabel: string
  benefitConditions: string
  minTransaction: number
  allocation: number
  issuedCount: number
  remaining: number
  startsAt: number
  endsAt: number
  expiresAt: number
  state: CampaignState
  claimLimit: number | null
  outletIds: string[]
  terms: string[]
  version: number
  serverTime: number
}

export interface IssuedVoucher {
  id: string
  campaignId: string
  title: string
  merchantName: string
  status: "active" | "redeemed" | "expired"
  claimedAt: number
  expiresAt: number
  redeemedAt: number | null
}

export interface ClaimReceipt {
  voucher: IssuedVoucher
  replayed: boolean
}

export interface CampaignError {
  code: string
  requestId?: string
  retryAfterSeconds?: number
}

export type Result<T> =
  { ok: true; value: T } | { ok: false; error: CampaignError }

export interface CampaignApi {
  getCampaign(id: string): Promise<Result<Campaign>>
  claimVoucher(id: string, key: string): Promise<Result<ClaimReceipt>>
}
