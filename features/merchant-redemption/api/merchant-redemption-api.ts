import {
  apiClient,
  createIdempotencyKey,
  type ApiResult,
  type ListMerchantActivitiesQuery,
} from "@/lib/api"
import type {
  CampaignDto,
  MerchantActivityDto,
  MerchantActivityPageDto,
  RedemptionDto,
  ValidationResultDto,
} from "@/lib/server/v1/types"
import type { RedemptionHistoryItem } from "../types"

const WIB_OFFSET_MS = 7 * 60 * 60 * 1000
const DAY_MS = 24 * 60 * 60 * 1000

function formatTimeHm(iso: string): string {
  const match = iso.match(/T(\d{2}:\d{2})/)
  return match ? match[1] : iso
}

export function formatTimeHmsWib(iso: string): string {
  const match = iso.match(/T(\d{2}:\d{2}:\d{2})/)
  return match ? `${match[1]} WIB` : iso
}

export function formatExpiresShort(iso: string): string {
  const match = iso.match(/T(\d{2}:\d{2})/)
  return match ? `Today ${match[1]} WIB` : iso
}

export function getTodayWibRange(now: Date = new Date()): {
  from: string
  to: string
} {
  const shifted = new Date(now.getTime() + WIB_OFFSET_MS)
  const formatDayStart = (d: Date) => {
    const y = d.getUTCFullYear()
    const m = String(d.getUTCMonth() + 1).padStart(2, "0")
    const day = String(d.getUTCDate()).padStart(2, "0")
    return `${y}-${m}-${day}T00:00:00+07:00`
  }
  const tomorrow = new Date(shifted.getTime() + DAY_MS)
  return {
    from: formatDayStart(shifted),
    to: formatDayStart(tomorrow),
  }
}

export function mapActivityDtoToHistoryItem(
  dto: MerchantActivityDto
): RedemptionHistoryItem {
  const labelMap: Record<string, string> = {
    REDEEMED: "REDEEMED",
    VALID: "VALID",
    ALREADY_REDEEMED: "ALREADY USED",
    BELOW_MINIMUM: "BELOW MIN.",
    EXPIRED: "EXPIRED",
    VOUCHER_EXPIRED: "EXPIRED",
    NOT_HONOURED: "NOT HONOURED",
    INVALID_CODE: "INVALID CODE",
  }

  const badgeVariant: RedemptionHistoryItem["resultBadgeVariant"] =
    dto.resultCode === "REDEEMED"
      ? "redeemed"
      : dto.resultCode === "VALID"
        ? "active"
        : "rejected"

  return {
    id: dto.id,
    timeLabel: formatTimeHm(dto.occurredAt),
    occurredAt: dto.occurredAt,
    action: dto.action,
    actionLabel:
      dto.action === "VOUCHER_REDEMPTION" ? "Redemption" : "Validation",
    resourceId: dto.resourceId,
    actorId: dto.actorId,
    outletId: dto.outletId,
    resultCode: dto.resultCode,
    resultBadgeLabel: labelMap[dto.resultCode] ?? dto.resultCode,
    resultBadgeVariant: badgeVariant,
    requestId: dto.requestId,
  }
}

export const merchantRedemptionApi = {
  validateVoucher(
    code: string,
    outletId: string
  ): Promise<ApiResult<ValidationResultDto>> {
    return apiClient.validateMerchantVoucher({ code, outletId })
  },

  redeemVoucher(
    voucherId: string,
    outletId: string,
    billAmountIdr: number,
    idempotencyKey: string = createIdempotencyKey("rdm")
  ): Promise<ApiResult<RedemptionDto>> {
    return apiClient.redeemMerchantVoucher(
      voucherId,
      { outletId, billAmountIdr },
      idempotencyKey
    )
  },

  getCampaign(campaignId: string): Promise<ApiResult<CampaignDto>> {
    return apiClient.getCampaign(campaignId)
  },

  listActivities(
    query: ListMerchantActivitiesQuery = {},
    signal?: AbortSignal
  ): Promise<ApiResult<MerchantActivityPageDto>> {
    return apiClient.listMerchantActivities(query, signal)
  },
}
