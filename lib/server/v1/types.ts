export type Role = "CUSTOMER" | "CASHIER" | "MERCHANT_MANAGER" | "OPERATOR"

export type CampaignCategory = "FOOD_BEVERAGE" | "RETAIL" | "LIFESTYLE"

export type CampaignState = "DRAFT" | "UPCOMING" | "LIVE" | "SOLD_OUT" | "ENDED"

export type CampaignAvailability = Exclude<CampaignState, "DRAFT">

export type CampaignSort = "endingSoon" | "startingSoon" | "newest"

export type BenefitKind = "PERCENTAGE" | "FIXED_AMOUNT" | "BUY_ONE_GET_ONE"

export type VoucherStatus = "ACTIVE" | "REDEEMED" | "EXPIRED"

export type ValidationReason =
  | "VALID"
  | "INVALID_CODE"
  | "EXPIRED"
  | "ALREADY_REDEEMED"
  | "NOT_HONOURED"

export interface ApiEnvelope<T> {
  code: string
  message: string
  data: T
  requestId: string
  serverTime: string
}

export interface BenefitDto {
  kind: BenefitKind
  label: string
  value: number | null
  conditions: string
}

export interface CampaignDto {
  id: string
  merchantId: string
  merchantName: string
  category: CampaignCategory
  title: string
  benefit: BenefitDto
  minTransactionIdr: number
  allocation: number
  issuedCount: number
  remaining: number
  startsAt: string
  endsAt: string
  expiresAt: string
  state: CampaignState
  claimLimitPerCustomer: number | null
  participatingOutletIds: string[]
  terms: string[]
  version: number
}

export interface CampaignPageDto {
  items: CampaignDto[]
  nextCursor: string | null
}

export interface VoucherDto {
  id: string
  campaignId: string
  campaignTitle: string
  merchantName: string
  status: VoucherStatus
  claimedAt: string
  expiresAt: string
  redeemedAt: string | null
}

export interface VoucherPageDto {
  items: VoucherDto[]
  nextCursor: string | null
}

export interface VoucherPresentationDto extends VoucherDto {
  code: string
  qrValue: string
  minTransactionIdr: number
  participatingOutletIds: string[]
}

export interface ValidationResultDto {
  eligible: boolean
  reason: ValidationReason
  voucher: VoucherDto | null
  minTransactionIdr: number | null
  validatedAt: string
}

export interface RedemptionDto {
  id: string
  voucherId: string
  outletId: string
  staffId: string
  billAmountIdr: number
  redeemedAt: string
}

export interface SessionActor {
  userId: string
  name: string
  email: string
  role: Role
  merchantId?: string
  outletIds?: string[]
}

export interface OutletRecord {
  id: string
  merchantId: string
  name: string
  location: string
  address: string
}

export interface CampaignRecord {
  id: string
  merchantId: string
  merchantName: string
  category: CampaignCategory
  title: string
  benefit: BenefitDto
  minTransactionIdr: number
  allocation: number
  issuedCount: number
  startsAt: string
  endsAt: string
  expiresAt: string
  publicationStatus: "DRAFT" | "PUBLISHED"
  claimLimitPerCustomer: number | null
  participatingOutletIds: string[]
  terms: string[]
  version: number
  createdAt: string
}

export interface VoucherRecord {
  id: string
  code: string
  campaignId: string
  campaignTitle: string
  merchantId: string
  merchantName: string
  customerId: string
  state: "ACTIVE" | "REDEEMED"
  claimedAt: string
  expiresAt: string
  redeemedAt: string | null
}

export interface RedemptionRecord {
  id: string
  voucherId: string
  outletId: string
  staffId: string
  billAmountIdr: number
  redeemedAt: string
}

export type MerchantActivityAction =
  | "VOUCHER_VALIDATION"
  | "VOUCHER_REDEMPTION"

export type MerchantActivityResultCode =
  | "VALID"
  | "INVALID_CODE"
  | "EXPIRED"
  | "ALREADY_REDEEMED"
  | "NOT_HONOURED"
  | "REDEEMED"
  | "VOUCHER_EXPIRED"
  | "BELOW_MINIMUM"

export interface ActivityRecord {
  id: string
  actorId: string
  merchantId: string | null
  outletId: string | null
  action: string
  resourceId: string | null
  resultCode: string
  requestId: string
  occurredAt: string
}

export interface MerchantActivityDto {
  id: string
  actorId: string
  merchantId: string
  outletId: string | null
  action: MerchantActivityAction
  resourceId: string | null
  resultCode: MerchantActivityResultCode
  requestId: string
  occurredAt: string
}

export interface MerchantActivityPageDto {
  items: MerchantActivityDto[]
  nextCursor: string | null
}

export interface IdempotencyRecord {
  actorId: string
  operation: string
  key: string
  fingerprint: string
  responseStatus: number
  responseCode: string
  responseMessage: string
  responseData: unknown
  resourceId: string | null
  expiresAtMs: number
}
