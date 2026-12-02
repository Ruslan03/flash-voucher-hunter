import {
  apiClient,
  type ApiResult,
  type ListMyVouchersQuery,
} from "@/lib/api"
import type { DealArtworkType, MerchantTone } from "@/lib/mock-home-data"
import type {
  CampaignDto,
  VoucherDto,
  VoucherPageDto,
  VoucherPresentationDto,
  VoucherStatus,
} from "@/lib/server/v1/types"
import type { MyVoucherItem, MyVoucherTab, VoucherTabCounts } from "../types"

const MERCHANT_NAME_VISUALS: Record<
  string,
  { initials: string; tone: MerchantTone; artwork: DealArtworkType }
> = {
  "pizza palazzo": { initials: "PP", tone: "destructive", artwork: "pizza" },
  "kopi senja": { initials: "KS", tone: "orange", artwork: "coffee" },
  "urban stride": { initials: "US", tone: "success", artwork: "sneaker" },
  "glow lab": { initials: "GL", tone: "purple", artwork: "skincare" },
  "burger barn": { initials: "BB", tone: "orange", artwork: "burger" },
  "boba moon": { initials: "BM", tone: "purple", artwork: "boba" },
  "sushi hanabi": { initials: "SH", tone: "night", artwork: "sushi" },
  "green bowl": { initials: "GB", tone: "success", artwork: "salad" },
}

const MONTHS_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
]

function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean)
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase()
  }
  return name.slice(0, 2).toUpperCase()
}

function parseIsoParts(iso: string) {
  const match = iso.match(
    /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})/
  )
  if (!match) {
    return null
  }
  return {
    year: match[1],
    monthIndex: Number.parseInt(match[2], 10) - 1,
    day: match[3],
    hm: `${match[4]}:${match[5]}`,
    hms: `${match[4]}:${match[5]}:${match[6]}`,
    dateKey: `${match[1]}-${match[2]}-${match[3]}`,
  }
}

function formatDateOrToday(iso: string, serverTime?: string | null): string {
  const parts = parseIsoParts(iso)
  if (!parts) return iso
  const refParts = serverTime ? parseIsoParts(serverTime) : null
  if (refParts && refParts.dateKey === parts.dateKey) {
    return `Today ${parts.hm} WIB`
  }
  const month = MONTHS_SHORT[parts.monthIndex] ?? ""
  return `${Number.parseInt(parts.day, 10)} ${month}, ${parts.hm} WIB`
}

function formatClaimedTime(iso: string): string {
  const parts = parseIsoParts(iso)
  return parts ? `${parts.hms} WIB` : iso
}

export function mapTabToApiStatus(tab: MyVoucherTab): VoucherStatus {
  if (tab === "redeemed") return "REDEEMED"
  if (tab === "expired") return "EXPIRED"
  return "ACTIVE"
}

export function mapApiStatusToTab(status: VoucherStatus): MyVoucherTab {
  if (status === "REDEEMED") return "redeemed"
  if (status === "EXPIRED") return "expired"
  return "active"
}

export function mapVoucherDtoToMyVoucherItem(
  dto: VoucherDto,
  serverTime?: string | null
): MyVoucherItem {
  const visual = MERCHANT_NAME_VISUALS[dto.merchantName.toLowerCase()]
  const tabStatus = mapApiStatusToTab(dto.status)
  const expiresAtShort = formatDateOrToday(dto.expiresAt, serverTime)

  let timestampRowLabel = `Expires ${expiresAtShort.replace(/^Today/, "today")}`
  if (dto.status === "REDEEMED" && dto.redeemedAt) {
    timestampRowLabel = `Redeemed ${formatDateOrToday(dto.redeemedAt, serverTime).replace(" WIB", "")}`
  } else if (dto.status === "EXPIRED") {
    timestampRowLabel = `Expired ${expiresAtShort.replace(" WIB", "")}`
  }

  return {
    id: dto.id,
    qrValue: dto.id,
    campaignId: dto.campaignId,
    campaignTitle: dto.campaignTitle,
    merchantName: dto.merchantName,
    merchantInitials: visual?.initials ?? getInitials(dto.merchantName),
    merchantTone: visual?.tone ?? "orange",
    artwork: visual?.artwork ?? "pizza",
    status: tabStatus,
    apiStatus: dto.status,
    claimedAt: dto.claimedAt,
    claimedAtLabel: formatClaimedTime(dto.claimedAt),
    expiresAt: dto.expiresAt,
    expiresAtShort,
    timestampRowLabel,
    redeemedAt: dto.redeemedAt,
  }
}

export function computeTabCounts(items: MyVoucherItem[]): VoucherTabCounts {
  const counts: VoucherTabCounts = { active: 0, redeemed: 0, expired: 0 }
  for (const item of items) {
    counts[item.status] += 1
  }
  return counts
}

export const myVouchersApi = {
  listMyVouchers(
    query: ListMyVouchersQuery = {},
    signal?: AbortSignal
  ): Promise<ApiResult<VoucherPageDto>> {
    return apiClient.listMyVouchers(query, signal)
  },

  getVoucherDetail(
    voucherId: string,
    signal?: AbortSignal
  ): Promise<ApiResult<VoucherPresentationDto>> {
    return apiClient.getMyVoucherDetail(voucherId, signal)
  },

  getCampaign(
    campaignId: string,
    signal?: AbortSignal
  ): Promise<ApiResult<CampaignDto>> {
    return apiClient.getCampaign(campaignId, signal)
  },
}
