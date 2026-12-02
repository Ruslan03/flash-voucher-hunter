import type { CampaignDto, Envelope, VoucherDto } from "./api-dto"

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}
function text(value: unknown): value is string {
  return typeof value === "string" && value.length > 0
}
function integer(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0
}
function date(value: unknown): value is string {
  return (
    text(value) &&
    /T.*(Z|[+-]\d{2}:\d{2})$/.test(value) &&
    Number.isFinite(Date.parse(value))
  )
}
function strings(value: unknown): value is string[] {
  return Array.isArray(value) && value.every(text)
}

export function validEnvelope(value: unknown): value is Envelope<unknown> {
  return (
    record(value) &&
    text(value.code) &&
    typeof value.message === "string" &&
    text(value.requestId) &&
    date(value.serverTime) &&
    "data" in value
  )
}

export function validCampaign(
  value: unknown,
  id: string
): value is CampaignDto {
  if (!record(value) || !record(value.benefit)) return false
  const benefit = value.benefit
  return (
    value.id === id &&
    text(value.merchantId) &&
    text(value.merchantName) &&
    text(value.category) &&
    text(value.title) &&
    ["PERCENTAGE", "FIXED_AMOUNT", "BUY_ONE_GET_ONE"].includes(
      String(benefit.kind)
    ) &&
    text(benefit.label) &&
    typeof benefit.conditions === "string" &&
    (benefit.value === null || integer(benefit.value)) &&
    integer(value.minTransactionIdr) &&
    integer(value.allocation) &&
    value.allocation > 0 &&
    integer(value.issuedCount) &&
    integer(value.remaining) &&
    value.remaining === value.allocation - value.issuedCount &&
    date(value.startsAt) &&
    date(value.endsAt) &&
    date(value.expiresAt) &&
    Date.parse(value.startsAt) < Date.parse(value.endsAt) &&
    ["LIVE", "UPCOMING", "SOLD_OUT", "ENDED"].includes(String(value.state)) &&
    (value.claimLimitPerCustomer === null ||
      integer(value.claimLimitPerCustomer)) &&
    strings(value.participatingOutletIds) &&
    strings(value.terms) &&
    integer(value.version)
  )
}

export function validVoucher(
  value: unknown,
  campaignId: string
): value is VoucherDto {
  return (
    record(value) &&
    text(value.id) &&
    value.campaignId === campaignId &&
    text(value.campaignTitle) &&
    text(value.merchantName) &&
    ["ACTIVE", "REDEEMED", "EXPIRED"].includes(String(value.status)) &&
    date(value.claimedAt) &&
    date(value.expiresAt) &&
    (value.redeemedAt === null || date(value.redeemedAt))
  )
}
