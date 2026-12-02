import crypto from "node:crypto"

import { hasOutletAccess } from "./auth"
import {
  decodeCursor,
  encodeCursor,
  formatWibIso,
  sha256Hex,
} from "./http"
import type {
  ActivityRecord,
  CampaignAvailability,
  CampaignCategory,
  CampaignDto,
  CampaignPageDto,
  CampaignRecord,
  CampaignSort,
  CampaignState,
  IdempotencyRecord,
  MerchantActivityAction,
  MerchantActivityDto,
  MerchantActivityPageDto,
  MerchantActivityResultCode,
  OutletRecord,
  RedemptionDto,
  RedemptionRecord,
  SessionActor,
  ValidationReason,
  ValidationResultDto,
  VoucherDto,
  VoucherPageDto,
  VoucherPresentationDto,
  VoucherRecord,
  VoucherStatus,
} from "./types"

const IDEMPOTENCY_TTL_MS = 24 * 60 * 60 * 1000
const MINUTE_MS = 60 * 1000
const HOUR_MS = 60 * MINUTE_MS

interface MockV1DbState {
  outlets: OutletRecord[]
  campaigns: CampaignRecord[]
  vouchers: VoucherRecord[]
  redemptions: RedemptionRecord[]
  activities: ActivityRecord[]
  idempotency: Map<string, IdempotencyRecord>
  voucherSeq: number
  redemptionSeq: number
  activitySeq: number
}

const globalForMockV1Db = globalThis as typeof globalThis & {
  __fvhMockV1Db?: MockV1DbState
}

function offsetIso(baseMs: number, deltaMs: number): string {
  return formatWibIso(new Date(baseMs + deltaMs))
}

function createInitialDb(): MockV1DbState {
  const baseMs = Date.now()

  const outlets: OutletRecord[] = [
    {
      id: "O-0101",
      merchantId: "M-01",
      name: "Pizza Palazzo Kemang",
      location: "Jakarta Selatan",
      address: "Jl. Kemang Raya No. 12, Jakarta Selatan",
    },
    {
      id: "O-0102",
      merchantId: "M-01",
      name: "Pizza Palazzo Senopati",
      location: "Jakarta Selatan",
      address: "Jl. Senopati No. 45, Jakarta Selatan",
    },
    {
      id: "O-0201",
      merchantId: "M-02",
      name: "Kopi Senja Menteng",
      location: "Jakarta Pusat",
      address: "Jl. HOS Cokroaminoto No. 88, Jakarta Pusat",
    },
    {
      id: "O-0301",
      merchantId: "M-03",
      name: "Urban Stride Pondok Indah",
      location: "Jakarta Selatan",
      address: "Pondok Indah Mall 2 Lt. 1, Jakarta Selatan",
    },
    {
      id: "O-0401",
      merchantId: "M-04",
      name: "Glow Lab Kelapa Gading",
      location: "Jakarta Utara",
      address: "Mall Kelapa Gading 3 Lt. 2, Jakarta Utara",
    },
  ]

  const campaigns: CampaignRecord[] = [
    {
      id: "C-1001",
      merchantId: "M-01",
      merchantName: "Pizza Palazzo",
      category: "FOOD_BEVERAGE",
      title: "Lunch Rush – Pizza 50%",
      benefit: {
        kind: "PERCENTAGE",
        label: "50% off",
        value: 50,
        conditions: "Dine-in pizza orders only.",
      },
      minTransactionIdr: 100000,
      allocation: 100,
      issuedCount: 37,
      startsAt: offsetIso(baseMs, -1 * HOUR_MS),
      endsAt: offsetIso(baseMs, 2 * HOUR_MS),
      expiresAt: offsetIso(baseMs, 12 * HOUR_MS),
      publicationStatus: "PUBLISHED",
      claimLimitPerCustomer: 1,
      participatingOutletIds: ["O-0101"],
      terms: [
        "Valid for dine-in pizza at participating outlets.",
        "Show voucher before payment.",
      ],
      version: 1,
      createdAt: offsetIso(baseMs, -6 * HOUR_MS),
    },
    {
      id: "C-1002",
      merchantId: "M-02",
      merchantName: "Kopi Senja",
      category: "FOOD_BEVERAGE",
      title: "Afternoon Latte – Buy 1 Get 1",
      benefit: {
        kind: "BUY_ONE_GET_ONE",
        label: "Buy 1 Get 1",
        value: null,
        conditions: "Signature iced or hot latte.",
      },
      minTransactionIdr: 45000,
      allocation: 500,
      issuedCount: 288,
      startsAt: offsetIso(baseMs, -30 * MINUTE_MS),
      endsAt: offsetIso(baseMs, 4 * HOUR_MS),
      expiresAt: offsetIso(baseMs, 10 * HOUR_MS),
      publicationStatus: "PUBLISHED",
      claimLimitPerCustomer: 2,
      participatingOutletIds: ["O-0201"],
      terms: [
        "Valid for dine-in and takeaway.",
        "Cannot be combined with other promos.",
      ],
      version: 1,
      createdAt: offsetIso(baseMs, -5 * HOUR_MS),
    },
    {
      id: "C-1003",
      merchantId: "M-03",
      merchantName: "Urban Stride",
      category: "RETAIL",
      title: "Weekend Drop – IDR 150K Off",
      benefit: {
        kind: "FIXED_AMOUNT",
        label: "IDR 150.000 off",
        value: 150000,
        conditions: "Selected running footwear collection.",
      },
      minTransactionIdr: 899000,
      allocation: 60,
      issuedCount: 59,
      startsAt: offsetIso(baseMs, -2 * HOUR_MS),
      endsAt: offsetIso(baseMs, 3 * HOUR_MS),
      expiresAt: offsetIso(baseMs, 24 * HOUR_MS),
      publicationStatus: "PUBLISHED",
      claimLimitPerCustomer: null,
      participatingOutletIds: ["O-0301"],
      terms: [
        "Applicable on normal-priced items only.",
        "Present voucher at cashier before billing.",
      ],
      version: 1,
      createdAt: offsetIso(baseMs, -4 * HOUR_MS),
    },
    {
      id: "C-1004",
      merchantId: "M-04",
      merchantName: "Glow Lab",
      category: "LIFESTYLE",
      title: "Skincare Hour – 40% Off",
      benefit: {
        kind: "PERCENTAGE",
        label: "40% off",
        value: 40,
        conditions: "All hydration serums and cleansers.",
      },
      minTransactionIdr: 200000,
      allocation: 150,
      issuedCount: 0,
      startsAt: offsetIso(baseMs, 2 * HOUR_MS),
      endsAt: offsetIso(baseMs, 5 * HOUR_MS),
      expiresAt: offsetIso(baseMs, 18 * HOUR_MS),
      publicationStatus: "PUBLISHED",
      claimLimitPerCustomer: 1,
      participatingOutletIds: ["O-0401"],
      terms: [
        "Valid at participating Glow Lab boutiques.",
        "One voucher per transaction.",
      ],
      version: 1,
      createdAt: offsetIso(baseMs, -3 * HOUR_MS),
    },
    {
      id: "C-1005",
      merchantId: "M-01",
      merchantName: "Pizza Palazzo",
      category: "FOOD_BEVERAGE",
      title: "Morning Calzone Flash",
      benefit: {
        kind: "PERCENTAGE",
        label: "35% off",
        value: 35,
        conditions: "Calzone menu only.",
      },
      minTransactionIdr: 75000,
      allocation: 50,
      issuedCount: 50,
      startsAt: offsetIso(baseMs, -1 * HOUR_MS),
      endsAt: offsetIso(baseMs, 1 * HOUR_MS),
      expiresAt: offsetIso(baseMs, 8 * HOUR_MS),
      publicationStatus: "PUBLISHED",
      claimLimitPerCustomer: 1,
      participatingOutletIds: ["O-0101", "O-0102"],
      terms: ["Valid while voucher has not expired."],
      version: 2,
      createdAt: offsetIso(baseMs, -7 * HOUR_MS),
    },
    {
      id: "C-1006",
      merchantId: "M-01",
      merchantName: "Pizza Palazzo",
      category: "FOOD_BEVERAGE",
      title: "Early Bird Pasta 30%",
      benefit: {
        kind: "PERCENTAGE",
        label: "30% off",
        value: 30,
        conditions: "All handmade pasta dishes.",
      },
      minTransactionIdr: 90000,
      allocation: 80,
      issuedCount: 64,
      startsAt: offsetIso(baseMs, -5 * HOUR_MS),
      endsAt: offsetIso(baseMs, -1 * HOUR_MS),
      expiresAt: offsetIso(baseMs, 6 * HOUR_MS),
      publicationStatus: "PUBLISHED",
      claimLimitPerCustomer: 1,
      participatingOutletIds: ["O-0101"],
      terms: [
        "Claim window has ended, but issued vouchers remain valid until expiry.",
      ],
      version: 1,
      createdAt: offsetIso(baseMs, -8 * HOUR_MS),
    },
    {
      id: "C-1007",
      merchantId: "M-01",
      merchantName: "Pizza Palazzo",
      category: "FOOD_BEVERAGE",
      title: "Internal Draft – Midnight Pizza",
      benefit: {
        kind: "PERCENTAGE",
        label: "60% off",
        value: 60,
        conditions: "Internal draft campaign.",
      },
      minTransactionIdr: 120000,
      allocation: 20,
      issuedCount: 0,
      startsAt: offsetIso(baseMs, 3 * HOUR_MS),
      endsAt: offsetIso(baseMs, 6 * HOUR_MS),
      expiresAt: offsetIso(baseMs, 12 * HOUR_MS),
      publicationStatus: "DRAFT",
      claimLimitPerCustomer: 1,
      participatingOutletIds: [],
      terms: ["Draft only."],
      version: 1,
      createdAt: offsetIso(baseMs, -1 * HOUR_MS),
    },
  ]

  const vouchers: VoucherRecord[] = [
    {
      id: "V-5001",
      code: "PZ-LR50-8F3K-2Q9X",
      campaignId: "C-1001",
      campaignTitle: "Lunch Rush – Pizza 50%",
      merchantId: "M-01",
      merchantName: "Pizza Palazzo",
      customerId: "U-1001",
      state: "ACTIVE",
      claimedAt: offsetIso(baseMs, -45 * MINUTE_MS),
      expiresAt: offsetIso(baseMs, 12 * HOUR_MS),
      redeemedAt: null,
    },
    {
      id: "V-5002",
      code: "KS-LAT1-3Z7P-9R2W",
      campaignId: "C-1002",
      campaignTitle: "Afternoon Latte – Buy 1 Get 1",
      merchantId: "M-02",
      merchantName: "Kopi Senja",
      customerId: "U-1001",
      state: "ACTIVE",
      claimedAt: offsetIso(baseMs, -20 * MINUTE_MS),
      expiresAt: offsetIso(baseMs, 10 * HOUR_MS),
      redeemedAt: null,
    },
    {
      id: "V-5003",
      code: "PZ-EB30-4M2N-7K8P",
      campaignId: "C-1006",
      campaignTitle: "Early Bird Pasta 30%",
      merchantId: "M-01",
      merchantName: "Pizza Palazzo",
      customerId: "U-1001",
      state: "ACTIVE",
      claimedAt: offsetIso(baseMs, -3 * HOUR_MS),
      expiresAt: offsetIso(baseMs, 6 * HOUR_MS),
      redeemedAt: null,
    },
    {
      id: "V-5004",
      code: "PZ-CALZ-9X1V-5T3Q",
      campaignId: "C-1005",
      campaignTitle: "Morning Calzone Flash",
      merchantId: "M-01",
      merchantName: "Pizza Palazzo",
      customerId: "U-1001",
      state: "REDEEMED",
      claimedAt: offsetIso(baseMs, -4 * HOUR_MS),
      expiresAt: offsetIso(baseMs, -10 * MINUTE_MS),
      redeemedAt: offsetIso(baseMs, -30 * MINUTE_MS),
    },
    {
      id: "V-5005",
      code: "PZ-EXP0-1A2B-3C4D",
      campaignId: "C-1006",
      campaignTitle: "Early Bird Pasta 30%",
      merchantId: "M-01",
      merchantName: "Pizza Palazzo",
      customerId: "U-1001",
      state: "ACTIVE",
      claimedAt: offsetIso(baseMs, -4 * HOUR_MS),
      expiresAt: offsetIso(baseMs, -1 * HOUR_MS),
      redeemedAt: null,
    },
    {
      id: "V-5006",
      code: "KS-BUDI-7Q8W-9E0R",
      campaignId: "C-1002",
      campaignTitle: "Afternoon Latte – Buy 1 Get 1",
      merchantId: "M-02",
      merchantName: "Kopi Senja",
      customerId: "U-1002",
      state: "ACTIVE",
      claimedAt: offsetIso(baseMs, -15 * MINUTE_MS),
      expiresAt: offsetIso(baseMs, 10 * HOUR_MS),
      redeemedAt: null,
    },
  ]

  const redemptions: RedemptionRecord[] = [
    {
      id: "R-7000",
      voucherId: "V-5004",
      outletId: "O-0101",
      staffId: "U-3001",
      billAmountIdr: 110000,
      redeemedAt: offsetIso(baseMs, -30 * MINUTE_MS),
    },
  ]

  const activities: ActivityRecord[] = [
    {
      id: "A-9001",
      actorId: "U-3001",
      merchantId: "M-01",
      outletId: "O-0101",
      action: "VOUCHER_REDEMPTION",
      resourceId: "V-5004",
      resultCode: "REDEEMED",
      requestId: "req-seed-redeem-1",
      occurredAt: offsetIso(baseMs, -30 * MINUTE_MS),
    },
    {
      id: "A-9002",
      actorId: "U-3001",
      merchantId: "M-01",
      outletId: "O-0101",
      action: "VOUCHER_VALIDATION",
      resourceId: "V-5004",
      resultCode: "ALREADY_REDEEMED",
      requestId: "req-seed-val-2",
      occurredAt: offsetIso(baseMs, -22 * MINUTE_MS),
    },
    {
      id: "A-9003",
      actorId: "U-3001",
      merchantId: "M-01",
      outletId: "O-0101",
      action: "VOUCHER_REDEMPTION",
      resourceId: "V-5001",
      resultCode: "BELOW_MINIMUM",
      requestId: "req-seed-rdm-3",
      occurredAt: offsetIso(baseMs, -12 * MINUTE_MS),
    },
  ]

  return {
    outlets,
    campaigns,
    vouchers,
    redemptions,
    activities,
    idempotency: new Map<string, IdempotencyRecord>(),
    voucherSeq: 5007,
    redemptionSeq: 7001,
    activitySeq: 9004,
  }
}

export function getDb(): MockV1DbState {
  if (!globalForMockV1Db.__fvhMockV1Db) {
    globalForMockV1Db.__fvhMockV1Db = createInitialDb()
  }
  return globalForMockV1Db.__fvhMockV1Db
}

export function computeCampaignState(
  campaign: CampaignRecord,
  nowMs: number
): CampaignState {
  if (campaign.publicationStatus === "DRAFT") {
    return "DRAFT"
  }
  const startsMs = Date.parse(campaign.startsAt)
  const endsMs = Date.parse(campaign.endsAt)
  const expiresMs = Date.parse(campaign.expiresAt)

  if (nowMs >= endsMs || nowMs >= expiresMs) {
    return "ENDED"
  }
  if (nowMs < startsMs) {
    return "UPCOMING"
  }
  if (campaign.issuedCount >= campaign.allocation) {
    return "SOLD_OUT"
  }
  return "LIVE"
}

export function toCampaignDto(
  campaign: CampaignRecord,
  nowMs: number
): CampaignDto {
  return {
    id: campaign.id,
    merchantId: campaign.merchantId,
    merchantName: campaign.merchantName,
    category: campaign.category,
    title: campaign.title,
    benefit: { ...campaign.benefit },
    minTransactionIdr: campaign.minTransactionIdr,
    allocation: campaign.allocation,
    issuedCount: campaign.issuedCount,
    remaining: Math.max(0, campaign.allocation - campaign.issuedCount),
    startsAt: campaign.startsAt,
    endsAt: campaign.endsAt,
    expiresAt: campaign.expiresAt,
    state: computeCampaignState(campaign, nowMs),
    claimLimitPerCustomer: campaign.claimLimitPerCustomer,
    participatingOutletIds: [...campaign.participatingOutletIds],
    terms: [...campaign.terms],
    version: campaign.version,
  }
}

export function computeVoucherStatus(
  voucher: VoucherRecord,
  nowMs: number
): VoucherStatus {
  if (voucher.state === "REDEEMED") {
    return "REDEEMED"
  }
  if (nowMs >= Date.parse(voucher.expiresAt)) {
    return "EXPIRED"
  }
  return "ACTIVE"
}

export function toVoucherDto(voucher: VoucherRecord, nowMs: number): VoucherDto {
  return {
    id: voucher.id,
    campaignId: voucher.campaignId,
    campaignTitle: voucher.campaignTitle,
    merchantName: voucher.merchantName,
    status: computeVoucherStatus(voucher, nowMs),
    claimedAt: voucher.claimedAt,
    expiresAt: voucher.expiresAt,
    redeemedAt: voucher.redeemedAt,
  }
}

function recordActivity(
  db: MockV1DbState,
  entry: Omit<ActivityRecord, "id">
): void {
  const id = `A-${db.activitySeq++}`
  db.activities.push({ id, ...entry })
}

function makeIdempotencyCompositeKey(
  actorId: string,
  operation: string,
  key: string
): string {
  return `${actorId}:${operation}:${key}`
}

function getActiveIdempotency(
  db: MockV1DbState,
  actorId: string,
  operation: string,
  key: string,
  nowMs: number
): IdempotencyRecord | null {
  const compositeKey = makeIdempotencyCompositeKey(actorId, operation, key)
  const existing = db.idempotency.get(compositeKey)
  if (!existing) {
    return null
  }
  if (existing.expiresAtMs <= nowMs) {
    db.idempotency.delete(compositeKey)
    return null
  }
  return existing
}

function saveIdempotency(
  db: MockV1DbState,
  record: IdempotencyRecord
): void {
  const compositeKey = makeIdempotencyCompositeKey(
    record.actorId,
    record.operation,
    record.key
  )
  db.idempotency.set(compositeKey, record)
}

export interface ListCampaignsParams {
  limit: number
  cursor: string | null
  q: string | null
  category: CampaignCategory | null
  merchantId: string | null
  location: string | null
  availability: CampaignAvailability | null
  sort: CampaignSort | null
}

export type ServiceResult<T> =
  | {
      ok: true
      status: number
      code: string
      message: string
      data: T
      serverTime: string
    }
  | {
      ok: false
      status: number
      code: string
      message: string
      serverTime: string
    }

export function listCampaignsV1(
  params: ListCampaignsParams
): ServiceResult<CampaignPageDto> {
  const db = getDb()
  const now = new Date()
  const nowMs = now.getTime()
  const serverTime = formatWibIso(now)

  const outletLocationMap = new Map(db.outlets.map((o) => [o.id, o.location]))

  const qLower = params.q?.trim().toLowerCase() ?? ""
  const locationLower = params.location?.trim().toLowerCase() ?? ""

  let rows = db.campaigns
    .filter((c) => c.publicationStatus === "PUBLISHED")
    .map((c) => ({ record: c, dto: toCampaignDto(c, nowMs) }))
    .filter(({ dto }) => {
      if (
        qLower &&
        !dto.title.toLowerCase().includes(qLower) &&
        !dto.merchantName.toLowerCase().includes(qLower)
      ) {
        return false
      }
      if (params.category && dto.category !== params.category) {
        return false
      }
      if (params.merchantId && dto.merchantId !== params.merchantId) {
        return false
      }
      if (locationLower) {
        const hasLocation = dto.participatingOutletIds.some((outletId) =>
          (outletLocationMap.get(outletId) ?? "")
            .toLowerCase()
            .includes(locationLower)
        )
        if (!hasLocation) {
          return false
        }
      }
      if (params.availability && dto.state !== params.availability) {
        return false
      }
      return true
    })

  const sortMode = params.sort ?? "endingSoon"
  rows = rows.sort((a, b) => {
    let diff = 0
    if (sortMode === "endingSoon") {
      diff = Date.parse(a.dto.endsAt) - Date.parse(b.dto.endsAt)
    } else if (sortMode === "startingSoon") {
      diff = Date.parse(a.dto.startsAt) - Date.parse(b.dto.startsAt)
    } else if (sortMode === "newest") {
      diff = Date.parse(b.record.createdAt) - Date.parse(a.record.createdAt)
    }
    if (diff !== 0) {
      return diff
    }
    return a.dto.id.localeCompare(b.dto.id)
  })

  let startIndex = 0
  if (params.cursor !== null) {
    const parsed = decodeCursor<{ offset?: unknown; sort?: unknown }>(
      params.cursor
    )
    if (
      !parsed ||
      typeof parsed.offset !== "number" ||
      !Number.isInteger(parsed.offset) ||
      parsed.offset < 0 ||
      parsed.sort !== sortMode
    ) {
      return {
        ok: false,
        status: 400,
        code: "REQUEST_INVALID",
        message: "Request fields or headers are invalid.",
        serverTime,
      }
    }
    startIndex = parsed.offset
  }

  const pageSlice = rows.slice(startIndex, startIndex + params.limit)
  const items = pageSlice.map((r) => r.dto)
  const nextOffset = startIndex + items.length
  const nextCursor =
    nextOffset < rows.length
      ? encodeCursor({ offset: nextOffset, sort: sortMode })
      : null

  if (items.length === 0) {
    return {
      ok: true,
      status: 200,
      code: "CAMPAIGNS_EMPTY",
      message: "No matching records.",
      data: { items: [], nextCursor: null },
      serverTime,
    }
  }

  return {
    ok: true,
    status: 200,
    code: "CAMPAIGNS_FOUND",
    message: "List promotions.",
    data: { items, nextCursor },
    serverTime,
  }
}

export function getCampaignByIdV1(
  campaignId: string
): ServiceResult<CampaignDto> {
  const db = getDb()
  const now = new Date()
  const nowMs = now.getTime()
  const serverTime = formatWibIso(now)

  const campaign = db.campaigns.find(
    (c) => c.id === campaignId && c.publicationStatus === "PUBLISHED"
  )
  if (!campaign) {
    return {
      ok: false,
      status: 404,
      code: "RESOURCE_NOT_FOUND",
      message: "Resource not found.",
      serverTime,
    }
  }

  return {
    ok: true,
    status: 200,
    code: "CAMPAIGN_FOUND",
    message: "Read a promotion.",
    data: toCampaignDto(campaign, nowMs),
    serverTime,
  }
}

export function claimCampaignVoucherV1(params: {
  actor: SessionActor
  campaignId: string
  idempotencyKey: string
  requestId: string
}): ServiceResult<VoucherDto> {
  const db = getDb()
  const now = new Date()
  const nowMs = now.getTime()
  const serverTime = formatWibIso(now)

  const operation = "claimVoucher"
  const fingerprint = sha256Hex(
    JSON.stringify({ path: `/api/v1/campaigns/${params.campaignId}/claims` })
  )

  const existingIdemp = getActiveIdempotency(
    db,
    params.actor.userId,
    operation,
    params.idempotencyKey,
    nowMs
  )
  if (existingIdemp) {
    if (existingIdemp.fingerprint !== fingerprint) {
      return {
        ok: false,
        status: 409,
        code: "IDEMPOTENCY_CONFLICT",
        message: "Key was used with a different request.",
        serverTime,
      }
    }
    if (existingIdemp.responseStatus === 201) {
      return {
        ok: true,
        status: 200,
        code: "CLAIM_REPLAYED",
        message: existingIdemp.responseMessage,
        data: existingIdemp.responseData as VoucherDto,
        serverTime,
      }
    }
    return {
      ok: false,
      status: existingIdemp.responseStatus,
      code: existingIdemp.responseCode,
      message: existingIdemp.responseMessage,
      serverTime,
    }
  }

  const campaign = db.campaigns.find(
    (c) => c.id === params.campaignId && c.publicationStatus === "PUBLISHED"
  )
  if (!campaign) {
    return {
      ok: false,
      status: 404,
      code: "RESOURCE_NOT_FOUND",
      message: "Resource not found.",
      serverTime,
    }
  }

  const state = computeCampaignState(campaign, nowMs)
  if (state === "UPCOMING" || state === "ENDED") {
    const code = "CAMPAIGN_NOT_LIVE"
    const message = "Campaign is not open for claims."
    recordActivity(db, {
      actorId: params.actor.userId,
      merchantId: campaign.merchantId,
      outletId: null,
      action: "VOUCHER_CLAIM_REJECTED",
      resourceId: campaign.id,
      resultCode: code,
      requestId: params.requestId,
      occurredAt: serverTime,
    })
    saveIdempotency(db, {
      actorId: params.actor.userId,
      operation,
      key: params.idempotencyKey,
      fingerprint,
      responseStatus: 409,
      responseCode: code,
      responseMessage: message,
      responseData: null,
      resourceId: campaign.id,
      expiresAtMs: nowMs + IDEMPOTENCY_TTL_MS,
    })
    return { ok: false, status: 409, code, message, serverTime }
  }

  if (state === "SOLD_OUT" || campaign.issuedCount >= campaign.allocation) {
    const code = "SOLD_OUT"
    const message = "All vouchers have been issued."
    recordActivity(db, {
      actorId: params.actor.userId,
      merchantId: campaign.merchantId,
      outletId: null,
      action: "VOUCHER_CLAIM_REJECTED",
      resourceId: campaign.id,
      resultCode: code,
      requestId: params.requestId,
      occurredAt: serverTime,
    })
    saveIdempotency(db, {
      actorId: params.actor.userId,
      operation,
      key: params.idempotencyKey,
      fingerprint,
      responseStatus: 409,
      responseCode: code,
      responseMessage: message,
      responseData: null,
      resourceId: campaign.id,
      expiresAtMs: nowMs + IDEMPOTENCY_TTL_MS,
    })
    return { ok: false, status: 409, code, message, serverTime }
  }

  if (campaign.claimLimitPerCustomer !== null) {
    const customerClaims = db.vouchers.filter(
      (v) =>
        v.campaignId === campaign.id && v.customerId === params.actor.userId
    ).length
    if (customerClaims >= campaign.claimLimitPerCustomer) {
      const code = "CLAIM_LIMIT_REACHED"
      const message = "Customer issuance limit reached."
      recordActivity(db, {
        actorId: params.actor.userId,
        merchantId: campaign.merchantId,
        outletId: null,
        action: "VOUCHER_CLAIM_REJECTED",
        resourceId: campaign.id,
        resultCode: code,
        requestId: params.requestId,
        occurredAt: serverTime,
      })
      saveIdempotency(db, {
        actorId: params.actor.userId,
        operation,
        key: params.idempotencyKey,
        fingerprint,
        responseStatus: 409,
        responseCode: code,
        responseMessage: message,
        responseData: null,
        resourceId: campaign.id,
        expiresAtMs: nowMs + IDEMPOTENCY_TTL_MS,
      })
      return { ok: false, status: 409, code, message, serverTime }
    }
  }

  // Atomic state mutation (in-memory single-threaded)
  campaign.issuedCount += 1
  campaign.version += 1

  const voucherId = `V-${db.voucherSeq++}`
  const randomPart = crypto.randomBytes(4).toString("hex").toUpperCase()
  const prefix = campaign.merchantName
    .replace(/[^A-Za-z]/g, "")
    .slice(0, 2)
    .toUpperCase()
  const voucherRecord: VoucherRecord = {
    id: voucherId,
    code: `${prefix}-FVH-${randomPart.slice(0, 4)}-${randomPart.slice(4, 8)}`,
    campaignId: campaign.id,
    campaignTitle: campaign.title,
    merchantId: campaign.merchantId,
    merchantName: campaign.merchantName,
    customerId: params.actor.userId,
    state: "ACTIVE",
    claimedAt: serverTime,
    expiresAt: campaign.expiresAt,
    redeemedAt: null,
  }
  db.vouchers.unshift(voucherRecord)

  const snapshotDto = toVoucherDto(voucherRecord, nowMs)

  recordActivity(db, {
    actorId: params.actor.userId,
    merchantId: campaign.merchantId,
    outletId: null,
    action: "VOUCHER_CLAIMED",
    resourceId: voucherId,
    resultCode: "CLAIM_CREATED",
    requestId: params.requestId,
    occurredAt: serverTime,
  })

  saveIdempotency(db, {
    actorId: params.actor.userId,
    operation,
    key: params.idempotencyKey,
    fingerprint,
    responseStatus: 201,
    responseCode: "CLAIM_CREATED",
    responseMessage: "Claim a voucher.",
    responseData: snapshotDto,
    resourceId: voucherId,
    expiresAtMs: nowMs + IDEMPOTENCY_TTL_MS,
  })

  return {
    ok: true,
    status: 201,
    code: "CLAIM_CREATED",
    message: "Claim a voucher.",
    data: snapshotDto,
    serverTime,
  }
}

export function listCustomerVouchersV1(params: {
  actor: SessionActor
  limit: number
  cursor: string | null
  status: VoucherStatus | null
}): ServiceResult<VoucherPageDto> {
  const db = getDb()
  const now = new Date()
  const nowMs = now.getTime()
  const serverTime = formatWibIso(now)

  const filtered = db.vouchers
    .filter((v) => v.customerId === params.actor.userId)
    .map((v) => toVoucherDto(v, nowMs))
    .filter((dto) => (!params.status ? true : dto.status === params.status))
    .sort((a, b) => {
      const diff = Date.parse(b.claimedAt) - Date.parse(a.claimedAt)
      if (diff !== 0) {
        return diff
      }
      return b.id.localeCompare(a.id)
    })

  let startIndex = 0
  if (params.cursor !== null) {
    const parsed = decodeCursor<{ offset?: unknown; status?: unknown }>(
      params.cursor
    )
    if (
      !parsed ||
      typeof parsed.offset !== "number" ||
      !Number.isInteger(parsed.offset) ||
      parsed.offset < 0 ||
      parsed.status !== (params.status ?? "ALL")
    ) {
      return {
        ok: false,
        status: 400,
        code: "REQUEST_INVALID",
        message: "Request fields or headers are invalid.",
        serverTime,
      }
    }
    startIndex = parsed.offset
  }

  const items = filtered.slice(startIndex, startIndex + params.limit)
  const nextOffset = startIndex + items.length
  const nextCursor =
    nextOffset < filtered.length
      ? encodeCursor({ offset: nextOffset, status: params.status ?? "ALL" })
      : null

  if (items.length === 0) {
    return {
      ok: true,
      status: 200,
      code: "VOUCHERS_EMPTY",
      message: "No matching records.",
      data: { items: [], nextCursor: null },
      serverTime,
    }
  }

  return {
    ok: true,
    status: 200,
    code: "VOUCHERS_FOUND",
    message: "List customer vouchers.",
    data: { items, nextCursor },
    serverTime,
  }
}

export function getCustomerVoucherDetailV1(params: {
  actor: SessionActor
  voucherId: string
}): ServiceResult<VoucherPresentationDto> {
  const db = getDb()
  const now = new Date()
  const nowMs = now.getTime()
  const serverTime = formatWibIso(now)

  const voucher = db.vouchers.find(
    (v) => v.id === params.voucherId && v.customerId === params.actor.userId
  )
  if (!voucher) {
    return {
      ok: false,
      status: 404,
      code: "RESOURCE_NOT_FOUND",
      message: "Resource not found.",
      serverTime,
    }
  }

  const campaign = db.campaigns.find((c) => c.id === voucher.campaignId)
  const baseDto = toVoucherDto(voucher, nowMs)

  return {
    ok: true,
    status: 200,
    code: "VOUCHER_FOUND",
    message: "Get customer voucher detail.",
    data: {
      ...baseDto,
      code: voucher.code,
      qrValue: voucher.code,
      minTransactionIdr: campaign?.minTransactionIdr ?? 0,
      participatingOutletIds: campaign
        ? [...campaign.participatingOutletIds]
        : [],
    },
    serverTime,
  }
}

export function validateMerchantVoucherV1(params: {
  actor: SessionActor
  code: string
  outletId: string
  requestId: string
}): ServiceResult<ValidationResultDto> {
  const db = getDb()
  const now = new Date()
  const nowMs = now.getTime()
  const serverTime = formatWibIso(now)

  if (!hasOutletAccess(params.actor, params.outletId)) {
    return {
      ok: false,
      status: 403,
      code: "FORBIDDEN",
      message: "This action is outside your access scope.",
      serverTime,
    }
  }

  const outlet = db.outlets.find((o) => o.id === params.outletId)
  if (!outlet) {
    return {
      ok: false,
      status: 404,
      code: "RESOURCE_NOT_FOUND",
      message: "Resource not found.",
      serverTime,
    }
  }

  const normalizedCode = params.code.trim().toUpperCase()
  const voucher = db.vouchers.find(
    (v) => v.code === params.code || v.code.toUpperCase() === normalizedCode
  )

  const finishValidation = (
    eligible: boolean,
    reason: ValidationReason,
    voucherDto: VoucherDto | null,
    minTransactionIdr: number | null,
    resourceId: string | null
  ): ServiceResult<ValidationResultDto> => {
    recordActivity(db, {
      actorId: params.actor.userId,
      merchantId: outlet.merchantId,
      outletId: outlet.id,
      action: "VOUCHER_VALIDATION",
      resourceId:
        reason === "INVALID_CODE" || reason === "NOT_HONOURED"
          ? null
          : resourceId,
      resultCode: reason,
      requestId: params.requestId,
      occurredAt: serverTime,
    })

    return {
      ok: true,
      status: 200,
      code: "VALIDATION_COMPLETED",
      message: "Validate a voucher.",
      data: {
        eligible,
        reason,
        voucher: voucherDto,
        minTransactionIdr,
        validatedAt: serverTime,
      },
      serverTime,
    }
  }

  if (!voucher) {
    return finishValidation(false, "INVALID_CODE", null, null, null)
  }

  const campaign = db.campaigns.find((c) => c.id === voucher.campaignId)
  if (
    !campaign ||
    voucher.merchantId !== outlet.merchantId ||
    !campaign.participatingOutletIds.includes(outlet.id)
  ) {
    return finishValidation(false, "NOT_HONOURED", null, null, null)
  }

  const effectiveStatus = computeVoucherStatus(voucher, nowMs)
  if (effectiveStatus === "REDEEMED") {
    return finishValidation(false, "ALREADY_REDEEMED", null, null, voucher.id)
  }

  if (effectiveStatus === "EXPIRED") {
    return finishValidation(false, "EXPIRED", null, null, voucher.id)
  }

  return finishValidation(
    true,
    "VALID",
    toVoucherDto(voucher, nowMs),
    campaign.minTransactionIdr,
    voucher.id
  )
}

export function redeemMerchantVoucherV1(params: {
  actor: SessionActor
  voucherId: string
  outletId: string
  billAmountIdr: number
  idempotencyKey: string
  requestId: string
}): ServiceResult<RedemptionDto> {
  const db = getDb()
  const now = new Date()
  const nowMs = now.getTime()
  const serverTime = formatWibIso(now)

  if (!hasOutletAccess(params.actor, params.outletId)) {
    return {
      ok: false,
      status: 403,
      code: "FORBIDDEN",
      message: "This action is outside your access scope.",
      serverTime,
    }
  }

  const operation = "redeemVoucher"
  const fingerprint = sha256Hex(
    JSON.stringify({
      path: `/api/v1/merchant/vouchers/${params.voucherId}/redeem`,
      outletId: params.outletId,
      billAmountIdr: params.billAmountIdr,
    })
  )

  const existingIdemp = getActiveIdempotency(
    db,
    params.actor.userId,
    operation,
    params.idempotencyKey,
    nowMs
  )
  if (existingIdemp) {
    if (existingIdemp.fingerprint !== fingerprint) {
      return {
        ok: false,
        status: 409,
        code: "IDEMPOTENCY_CONFLICT",
        message: "Key was used with a different request.",
        serverTime,
      }
    }
    if (existingIdemp.responseStatus === 201) {
      return {
        ok: true,
        status: 200,
        code: "REDEMPTION_REPLAYED",
        message: existingIdemp.responseMessage,
        data: existingIdemp.responseData as RedemptionDto,
        serverTime,
      }
    }
    return {
      ok: false,
      status: existingIdemp.responseStatus,
      code: existingIdemp.responseCode,
      message: existingIdemp.responseMessage,
      serverTime,
    }
  }

  const outlet = db.outlets.find((o) => o.id === params.outletId)
  if (!outlet) {
    return {
      ok: false,
      status: 404,
      code: "RESOURCE_NOT_FOUND",
      message: "Resource not found.",
      serverTime,
    }
  }

  const voucher = db.vouchers.find((v) => v.id === params.voucherId)
  if (!voucher || voucher.merchantId !== outlet.merchantId) {
    return {
      ok: false,
      status: 404,
      code: "RESOURCE_NOT_FOUND",
      message: "Resource not found.",
      serverTime,
    }
  }

  const campaign = db.campaigns.find((c) => c.id === voucher.campaignId)
  if (!campaign || !campaign.participatingOutletIds.includes(outlet.id)) {
    return {
      ok: false,
      status: 403,
      code: "FORBIDDEN",
      message: "This action is outside your access scope.",
      serverTime,
    }
  }

  const rejectWithIdempotency = (
    status: number,
    code: string,
    message: string
  ): ServiceResult<RedemptionDto> => {
    recordActivity(db, {
      actorId: params.actor.userId,
      merchantId: outlet.merchantId,
      outletId: outlet.id,
      action: "VOUCHER_REDEMPTION",
      resourceId: voucher.id,
      resultCode: code,
      requestId: params.requestId,
      occurredAt: serverTime,
    })
    saveIdempotency(db, {
      actorId: params.actor.userId,
      operation,
      key: params.idempotencyKey,
      fingerprint,
      responseStatus: status,
      responseCode: code,
      responseMessage: message,
      responseData: null,
      resourceId: voucher.id,
      expiresAtMs: nowMs + IDEMPOTENCY_TTL_MS,
    })
    return { ok: false, status, code, message, serverTime }
  }

  const effectiveStatus = computeVoucherStatus(voucher, nowMs)
  if (
    effectiveStatus === "REDEEMED" ||
    db.redemptions.some((r) => r.voucherId === voucher.id)
  ) {
    return rejectWithIdempotency(
      409,
      "ALREADY_REDEEMED",
      "Voucher has already been redeemed."
    )
  }

  if (effectiveStatus === "EXPIRED") {
    return rejectWithIdempotency(409, "VOUCHER_EXPIRED", "Voucher has expired.")
  }

  if (params.billAmountIdr < campaign.minTransactionIdr) {
    return rejectWithIdempotency(
      422,
      "BELOW_MINIMUM",
      "Bill amount is below the campaign minimum."
    )
  }

  // Atomic redemption commit (in-memory)
  const redemption: RedemptionRecord = {
    id: `R-${db.redemptionSeq++}`,
    voucherId: voucher.id,
    outletId: outlet.id,
    staffId: params.actor.userId,
    billAmountIdr: params.billAmountIdr,
    redeemedAt: serverTime,
  }
  voucher.state = "REDEEMED"
  voucher.redeemedAt = serverTime
  db.redemptions.push(redemption)

  recordActivity(db, {
    actorId: params.actor.userId,
    merchantId: outlet.merchantId,
    outletId: outlet.id,
    action: "VOUCHER_REDEMPTION",
    resourceId: voucher.id,
    resultCode: "REDEEMED",
    requestId: params.requestId,
    occurredAt: serverTime,
  })

  saveIdempotency(db, {
    actorId: params.actor.userId,
    operation,
    key: params.idempotencyKey,
    fingerprint,
    responseStatus: 201,
    responseCode: "REDEEMED",
    responseMessage: "Redeem a voucher.",
    responseData: redemption,
    resourceId: redemption.id,
    expiresAtMs: nowMs + IDEMPOTENCY_TTL_MS,
  })

  return {
    ok: true,
    status: 201,
    code: "REDEEMED",
    message: "Redeem a voucher.",
    data: redemption,
    serverTime,
  }
}

export function listMerchantActivitiesV1(params: {
  actor: SessionActor
  limit: number
  cursor: string | null
  outletId: string | null
  action: MerchantActivityAction | null
  resultCode: MerchantActivityResultCode | null
  from: string | null
  to: string | null
}): ServiceResult<MerchantActivityPageDto> {
  const db = getDb()
  const now = new Date()
  const nowMs = now.getTime()
  const serverTime = formatWibIso(now)

  if (
    !params.actor.merchantId ||
    !params.actor.outletIds ||
    params.actor.outletIds.length === 0
  ) {
    return {
      ok: false,
      status: 403,
      code: "FORBIDDEN",
      message: "This action is outside your access scope.",
      serverTime,
    }
  }

  if (params.outletId && !hasOutletAccess(params.actor, params.outletId)) {
    return {
      ok: false,
      status: 403,
      code: "FORBIDDEN",
      message: "This action is outside your access scope.",
      serverTime,
    }
  }

  const filterFingerprint = sha256Hex(
    JSON.stringify({
      actorId: params.actor.userId,
      outletId: params.outletId,
      action: params.action,
      resultCode: params.resultCode,
      from: params.from,
      to: params.to,
      limit: params.limit,
    })
  )

  let cursorBound: {
    occurredAtMs: number
    id: string
    upperBoundMs: number
  } | null = null

  if (params.cursor !== null) {
    const parsed = decodeCursor<{
      fp?: unknown
      ts?: unknown
      id?: unknown
      ub?: unknown
    }>(params.cursor)
    if (
      !parsed ||
      parsed.fp !== filterFingerprint ||
      typeof parsed.ts !== "number" ||
      !Number.isFinite(parsed.ts) ||
      typeof parsed.id !== "string" ||
      parsed.id.length === 0 ||
      typeof parsed.ub !== "number" ||
      !Number.isFinite(parsed.ub)
    ) {
      return {
        ok: false,
        status: 400,
        code: "REQUEST_INVALID",
        message: "Request fields or headers are invalid.",
        serverTime,
      }
    }
    cursorBound = {
      occurredAtMs: parsed.ts,
      id: parsed.id,
      upperBoundMs: parsed.ub,
    }
  }

  const allowedOutlets = new Set(params.actor.outletIds)
  const isCashier = params.actor.role === "CASHIER"
  const fromMs = params.from ? Date.parse(params.from) : null
  const toMs = params.to ? Date.parse(params.to) : null
  const upperBoundMs = cursorBound?.upperBoundMs ?? nowMs

  const filtered = db.activities
    .filter(
      (a): a is ActivityRecord & {
        merchantId: string
        action: MerchantActivityAction
        resultCode: MerchantActivityResultCode
      } =>
        a.merchantId === params.actor.merchantId &&
        (a.action === "VOUCHER_VALIDATION" || a.action === "VOUCHER_REDEMPTION")
    )
    .filter((a) => {
      if (isCashier) {
        return (
          a.actorId === params.actor.userId &&
          a.outletId !== null &&
          allowedOutlets.has(a.outletId)
        )
      }
      // MERCHANT_MANAGER
      return a.outletId === null || allowedOutlets.has(a.outletId)
    })
    .filter((a) => (params.outletId ? a.outletId === params.outletId : true))
    .filter((a) => (params.action ? a.action === params.action : true))
    .filter((a) =>
      params.resultCode ? a.resultCode === params.resultCode : true
    )
    .filter((a) => {
      const occurredMs = Date.parse(a.occurredAt)
      if (occurredMs > upperBoundMs) return false
      if (fromMs !== null && occurredMs < fromMs) return false
      if (toMs !== null && occurredMs >= toMs) return false
      return true
    })
    .sort((a, b) => {
      const diff = Date.parse(b.occurredAt) - Date.parse(a.occurredAt)
      if (diff !== 0) return diff
      return b.id.localeCompare(a.id)
    })
    .filter((a) => {
      if (!cursorBound) return true
      const occurredMs = Date.parse(a.occurredAt)
      if (occurredMs < cursorBound.occurredAtMs) return true
      if (occurredMs === cursorBound.occurredAtMs) {
        return a.id.localeCompare(cursorBound.id) < 0
      }
      return false
    })

  const pageWithLookahead = filtered.slice(0, params.limit + 1)
  const hasMore = pageWithLookahead.length > params.limit
  const slice = hasMore
    ? pageWithLookahead.slice(0, params.limit)
    : pageWithLookahead

  const items: MerchantActivityDto[] = slice.map((a) => ({
    id: a.id,
    actorId: a.actorId,
    merchantId: a.merchantId,
    outletId: a.outletId,
    action: a.action,
    resourceId:
      a.action === "VOUCHER_VALIDATION" &&
      (a.resultCode === "INVALID_CODE" || a.resultCode === "NOT_HONOURED")
        ? null
        : a.resourceId,
    resultCode: a.resultCode,
    requestId: a.requestId,
    occurredAt: a.occurredAt,
  }))

  const lastItem = items[items.length - 1]
  const nextCursor =
    hasMore && lastItem
      ? encodeCursor({
          fp: filterFingerprint,
          ts: Date.parse(lastItem.occurredAt),
          id: lastItem.id,
          ub: upperBoundMs,
        })
      : null

  if (items.length === 0) {
    return {
      ok: true,
      status: 200,
      code: "ACTIVITIES_EMPTY",
      message: "No matching records.",
      data: { items: [], nextCursor: null },
      serverTime,
    }
  }

  return {
    ok: true,
    status: 200,
    code: "ACTIVITIES_FOUND",
    message: "List merchant activities.",
    data: { items, nextCursor },
    serverTime,
  }
}
