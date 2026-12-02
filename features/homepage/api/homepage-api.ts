import { apiClient, type ApiResult, type ListCampaignsQuery } from "@/lib/api"
import {
  POPULAR_MERCHANTS,
  type DealArtworkType,
  type MerchantTone,
  type MockCampaign,
  type MockMerchant,
} from "@/lib/mock-home-data"
import type {
  CampaignCategory,
  CampaignDto,
  CampaignPageDto,
  CampaignSort,
} from "@/lib/server/v1/types"
import type { HomepageSort } from "../types"

const UI_TO_API_CATEGORY: Record<string, CampaignCategory | undefined> = {
  "Food & Drink": "FOOD_BEVERAGE",
  "Coffee & Tea": "FOOD_BEVERAGE",
  Fashion: "RETAIL",
  Groceries: "RETAIL",
  Beauty: "LIFESTYLE",
  Lifestyle: "LIFESTYLE",
  Entertainment: "LIFESTYLE",
  FOOD_BEVERAGE: "FOOD_BEVERAGE",
  RETAIL: "RETAIL",
  LIFESTYLE: "LIFESTYLE",
}

const API_TO_UI_CATEGORY: Record<CampaignCategory, string> = {
  FOOD_BEVERAGE: "Food & Drink",
  RETAIL: "Fashion",
  LIFESTYLE: "Lifestyle",
}

const MERCHANT_VISUALS: Record<
  string,
  {
    initials: string
    tone: MerchantTone
    artwork: DealArtworkType
    categoryLabel: string
  }
> = {
  "M-01": {
    initials: "PP",
    tone: "destructive",
    artwork: "pizza",
    categoryLabel: "Italian · Pizza",
  },
  "M-02": {
    initials: "KS",
    tone: "orange",
    artwork: "coffee",
    categoryLabel: "Coffee & Tea",
  },
  "M-03": {
    initials: "US",
    tone: "success",
    artwork: "sneaker",
    categoryLabel: "Fashion · Footwear",
  },
  "M-04": {
    initials: "GL",
    tone: "purple",
    artwork: "skincare",
    categoryLabel: "Beauty & Care",
  },
}

function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean)
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase()
  }
  return name.slice(0, 2).toUpperCase()
}

function formatWibTimeShort(iso: string): string {
  const match = iso.match(/T(\d{2}:\d{2})/)
  return match ? `${match[1]} WIB` : iso
}

export function mapHomepageCategoryToApi(
  category: string | null | undefined
): CampaignCategory | null {
  if (!category || category === "All") {
    return null
  }
  return UI_TO_API_CATEGORY[category] ?? null
}

export function mapHomepageSortToApi(sort: HomepageSort): CampaignSort {
  if (sort === "starting_soon") {
    return "startingSoon"
  }
  return "endingSoon"
}

export function mapCampaignDtoToHomepageItem(
  dto: CampaignDto,
  index = 0
): MockCampaign {
  const visual = MERCHANT_VISUALS[dto.merchantId]
  const isLive = dto.state === "LIVE"
  const timeLabel =
    dto.state === "UPCOMING"
      ? `Starts ${formatWibTimeShort(dto.startsAt)}`
      : dto.state === "SOLD_OUT"
        ? "Sold out"
        : dto.state === "ENDED"
          ? "Ended"
          : `Ends ${formatWibTimeShort(dto.endsAt)}`

  return {
    id: dto.id,
    merchantId: dto.merchantId,
    merchantName: dto.merchantName,
    merchantInitials: visual?.initials ?? getInitials(dto.merchantName),
    merchantTone: visual?.tone ?? "orange",
    title: dto.title,
    category: API_TO_UI_CATEGORY[dto.category] ?? dto.category,
    discountBadge: dto.benefit.label.toUpperCase(),
    status: isLive ? "live" : "upcoming",
    minTransaction: dto.minTransactionIdr,
    remaining: dto.remaining,
    allocation: dto.allocation,
    timeLabel,
    artwork: visual?.artwork ?? "pizza",
    section: isLive ? "flash" : "recommended",
    featured: dto.id === "C-1001" || (index === 0 && isLive),
  }
}

export function deriveHomepageMerchants(
  campaigns: CampaignDto[]
): MockMerchant[] {
  const counts = new Map<
    string,
    { name: string; count: number; category: CampaignCategory }
  >()

  for (const c of campaigns) {
    const existing = counts.get(c.merchantId)
    if (existing) {
      existing.count += 1
    } else {
      counts.set(c.merchantId, {
        name: c.merchantName,
        count: 1,
        category: c.category,
      })
    }
  }

  if (counts.size === 0) {
    return POPULAR_MERCHANTS
  }

  return Array.from(counts.entries()).map(([merchantId, info]) => {
    const visual = MERCHANT_VISUALS[merchantId]
    return {
      id: merchantId,
      initials: visual?.initials ?? getInitials(info.name),
      name: info.name,
      category: visual?.categoryLabel ?? API_TO_UI_CATEGORY[info.category],
      activeOffers: info.count,
      tone: visual?.tone ?? "orange",
    }
  })
}

export const homepageApi = {
  listCampaigns(
    query: ListCampaignsQuery,
    signal?: AbortSignal
  ): Promise<ApiResult<CampaignPageDto>> {
    return apiClient.listCampaigns(query, signal)
  },

  getCampaign(
    campaignId: string,
    signal?: AbortSignal
  ): Promise<ApiResult<CampaignDto>> {
    return apiClient.getCampaign(campaignId, signal)
  },
}
