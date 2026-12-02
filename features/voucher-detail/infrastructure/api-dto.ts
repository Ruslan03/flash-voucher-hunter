export interface Envelope<T> {
  code: string
  message: string
  data: T
  requestId: string
  serverTime: string
}

export interface CampaignDto {
  id: string
  merchantId: string
  merchantName: string
  category: string
  title: string
  benefit: {
    kind: "PERCENTAGE" | "FIXED_AMOUNT" | "BUY_ONE_GET_ONE"
    label: string
    value: number | null
    conditions: string
  }
  minTransactionIdr: number
  allocation: number
  issuedCount: number
  remaining: number
  startsAt: string
  endsAt: string
  expiresAt: string
  state: "LIVE" | "UPCOMING" | "SOLD_OUT" | "ENDED"
  claimLimitPerCustomer: number | null
  participatingOutletIds: string[]
  terms: string[]
  version: number
}

export interface VoucherDto {
  id: string
  campaignId: string
  campaignTitle: string
  merchantName: string
  status: "ACTIVE" | "REDEEMED" | "EXPIRED"
  claimedAt: string
  expiresAt: string
  redeemedAt: string | null
}
