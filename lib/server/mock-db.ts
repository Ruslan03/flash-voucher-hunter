import {
  HOME_CAMPAIGNS,
  POPULAR_MERCHANTS,
  type MockCampaign,
  type MockMerchant,
} from "@/lib/mock-home-data"
import type { ClaimedVoucher } from "@/stores/use-voucher-store"

interface MockDbState {
  campaigns: MockCampaign[]
  merchants: MockMerchant[]
  vouchers: ClaimedVoucher[]
}

const INITIAL_SERVER_VOUCHERS: ClaimedVoucher[] = [
  {
    id: "V-001",
    code: "PZ-LR50-8F3K-2Q9X",
    campaignId: "C-1001",
    campaignTitle: "Lunch Rush – Pizza 50%",
    merchantId: "M-01",
    merchantName: "Pizza Palazzo",
    merchantInitials: "PP",
    discountLabel: "50% OFF",
    minTransaction: 100000,
    status: "active",
    claimedAt: "12:00:07 WIB",
    expiresAt: "Today 23:59 WIB",
  },
  {
    id: "V-002",
    code: "KS-LAT1-3Z7P-9R2W",
    campaignId: "C-1002",
    campaignTitle: "Afternoon Latte – Buy 1 Get 1",
    merchantId: "M-02",
    merchantName: "Kopi Senja",
    merchantInitials: "KS",
    discountLabel: "B1G1",
    minTransaction: 45000,
    status: "active",
    claimedAt: "14:02:40 WIB",
    expiresAt: "Today 23:59 WIB",
  },
]

const globalForMockDb = globalThis as typeof globalThis & {
  __fvhMockDb?: MockDbState
}

function getDb(): MockDbState {
  if (!globalForMockDb.__fvhMockDb) {
    globalForMockDb.__fvhMockDb = {
      campaigns: HOME_CAMPAIGNS.map((c) => ({ ...c })),
      merchants: POPULAR_MERCHANTS.map((m) => ({ ...m })),
      vouchers: INITIAL_SERVER_VOUCHERS.map((v) => ({ ...v })),
    }
  }
  return globalForMockDb.__fvhMockDb
}

export interface CampaignFilterParams {
  q?: string | null
  category?: string | null
  merchant?: string | null
}

export function listCampaigns(filters: CampaignFilterParams = {}) {
  const db = getDb()
  const q = filters.q?.trim().toLowerCase() ?? ""
  const category = filters.category?.trim() ?? ""
  const merchant = filters.merchant?.trim() ?? ""

  const filtered = db.campaigns.filter((campaign) => {
    const matchesQuery =
      !q ||
      campaign.title.toLowerCase().includes(q) ||
      campaign.merchantName.toLowerCase().includes(q) ||
      campaign.category.toLowerCase().includes(q)

    const matchesCategory =
      !category || category === "All" || campaign.category === category

    const matchesMerchant =
      !merchant || campaign.merchantName.toLowerCase() === merchant.toLowerCase()

    return matchesQuery && matchesCategory && matchesMerchant
  })

  const featuredCampaign =
    db.campaigns.find((c) => c.featured) ?? db.campaigns[0] ?? null

  return {
    campaigns: filtered,
    featuredCampaign,
    total: filtered.length,
  }
}

export function listMerchants() {
  const db = getDb()
  return db.merchants
}

export function listVouchers() {
  const db = getDb()
  return db.vouchers
}

export type ClaimResult =
  | { ok: true; voucher: ClaimedVoucher; campaign: MockCampaign }
  | { ok: false; status: number; error: string }

export function claimCampaignVoucher(campaignId: string): ClaimResult {
  const db = getDb()
  const campaign = db.campaigns.find((c) => c.id === campaignId)

  if (!campaign) {
    return { ok: false, status: 404, error: "Campaign not found." }
  }

  if (campaign.status !== "live") {
    return {
      ok: false,
      status: 409,
      error: `${campaign.title} is not live yet (${campaign.timeLabel}).`,
    }
  }

  const existing = db.vouchers.find((v) => v.campaignId === campaign.id)
  if (existing) {
    return {
      ok: false,
      status: 409,
      error: `You already claimed ${campaign.title}.`,
    }
  }

  if (campaign.remaining <= 0) {
    return {
      ok: false,
      status: 409,
      error: `${campaign.title} is sold out.`,
    }
  }

  campaign.remaining -= 1

  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase()
  const now = new Date()
  const timeStr = now.toTimeString().slice(0, 8)

  const voucher: ClaimedVoucher = {
    id: `V-${Date.now()}`,
    code: `${campaign.merchantInitials}-FVH-${suffix}`,
    campaignId: campaign.id,
    campaignTitle: campaign.title,
    merchantId: campaign.merchantId,
    merchantName: campaign.merchantName,
    merchantInitials: campaign.merchantInitials,
    discountLabel: campaign.discountBadge,
    minTransaction: campaign.minTransaction,
    status: "active",
    claimedAt: `${timeStr} WIB`,
    expiresAt: "Today 23:59 WIB",
  }

  db.vouchers.unshift(voucher)

  return { ok: true, voucher, campaign: { ...campaign } }
}
