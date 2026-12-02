import { HOME_CAMPAIGNS } from "../mock-home-data"

interface MockCampaign {
  id: string
  merchantId: string
  merchantName: string
  category: string
  title: string
  benefit: {
    kind: string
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
  state: string
  claimLimitPerCustomer: number | null
  participatingOutletIds: string[]
  terms: string[]
  version: number
}

interface MockVoucher {
  id: string
  campaignId: string
  campaignTitle: string
  merchantName: string
  status: string
  claimedAt: string
  expiresAt: string
  redeemedAt: string | null
}

export function createMockVoucherApi(now = () => Date.now()) {
  const start = now()
  const campaigns = new Map<string, MockCampaign>()
  const issued = new Map<string, number>()
  const receipts = new Map<
    string,
    { campaignId: string; voucher?: MockVoucher; error?: string }
  >()
  for (const item of HOME_CAMPAIGNS) {
    const upcoming = item.status === "upcoming"
    const percentage = /^(\d+)%/.exec(item.discountBadge)
    campaigns.set(item.id, {
      id: item.id,
      merchantId: item.merchantId,
      merchantName: item.merchantName,
      category: item.category,
      title: item.title,
      benefit: {
        kind: percentage
          ? "PERCENTAGE"
          : item.artwork === "sneaker"
            ? "FIXED_AMOUNT"
            : "BUY_ONE_GET_ONE",
        label: item.discountBadge,
        value: percentage
          ? Number(percentage[1])
          : item.artwork === "sneaker"
            ? 150000
            : null,
        conditions: "Valid on eligible products at participating outlets.",
      },
      minTransactionIdr: item.minTransaction,
      allocation: item.allocation,
      issuedCount: upcoming ? 0 : item.allocation - item.remaining,
      remaining: upcoming ? item.allocation : item.remaining,
      startsAt: new Date(start + (upcoming ? 3600000 : -132000)).toISOString(),
      endsAt: new Date(start + (upcoming ? 4500000 : 768000)).toISOString(),
      expiresAt: new Date(start + 12 * 3600000).toISOString(),
      state: upcoming ? "UPCOMING" : "LIVE",
      claimLimitPerCustomer: item.id === "C-1002" ? null : 1,
      participatingOutletIds: [`O-${item.merchantId}-01`],
      terms: [
        "Valid at participating outlets.",
        "Show voucher before payment.",
        "Minimum transaction is before discount, tax and service charges.",
      ],
      version: 1,
    })
  }

  function respond(code: string, data: unknown, status = 200) {
    return Response.json(
      {
        code,
        message: code.replaceAll("_", " "),
        data,
        requestId: crypto.randomUUID(),
        serverTime: new Date(now()).toISOString(),
      },
      { status, headers: { "Cache-Control": "no-store" } }
    )
  }

  function currentState(campaign: MockCampaign) {
    if (
      now() >= Date.parse(campaign.endsAt) ||
      now() >= Date.parse(campaign.expiresAt)
    )
      return "ENDED"
    if (now() < Date.parse(campaign.startsAt)) return "UPCOMING"
    if (campaign.remaining === 0) return "SOLD_OUT"
    return "LIVE"
  }

  function getCampaign(id: string) {
    if (!id || id.length > 80) return respond("REQUEST_INVALID", null, 400)
    const campaign = campaigns.get(id)
    if (!campaign) return respond("RESOURCE_NOT_FOUND", null, 404)
    return respond("CAMPAIGN_FOUND", {
      ...campaign,
      state: currentState(campaign),
    })
  }

  function claim(request: Request, id: string) {
    const cookie = request.headers.get("cookie") ?? ""
    const actor = /(?:^|;\s*)fvh_session=([^;]+)/.exec(cookie)?.[1]
    const customers = [
      "demo-customer-rani",
      "demo-customer-bagas",
      "demo-customer-mei",
      "demo-customer-andi",
      "demo-customer-sari",
    ]
    if (actor === "demo-merchant-dewi") return respond("FORBIDDEN", null, 403)
    if (!actor || !customers.includes(actor))
      return respond("UNAUTHENTICATED", null, 401)
    if (request.headers.get("origin") !== new URL(request.url).origin)
      return respond("FORBIDDEN", null, 403)
    const rawKey = request.headers.get("Idempotency-Key") ?? ""
    if (
      !id ||
      id.length > 80 ||
      rawKey.length < 16 ||
      rawKey.length > 128 ||
      Number(request.headers.get("Content-Length") ?? 0) > 0
    )
      return respond("REQUEST_INVALID", null, 400)
    const campaign = campaigns.get(id)
    if (!campaign) return respond("RESOURCE_NOT_FOUND", null, 404)
    const key = `${actor}:${rawKey}`
    const previous = receipts.get(key)
    if (previous) {
      if (previous.campaignId !== id)
        return respond("IDEMPOTENCY_CONFLICT", null, 409)
      if (previous.error) return respond(previous.error, null, 409)
      return respond("CLAIM_REPLAYED", previous.voucher)
    }
    let error: string | undefined
    const state = currentState(campaign)
    if (state === "SOLD_OUT") error = "SOLD_OUT"
    else if (state !== "LIVE") error = "CAMPAIGN_NOT_LIVE"
    else if (
      campaign.claimLimitPerCustomer !== null &&
      (issued.get(`${actor}:${id}`) ?? 0) >= campaign.claimLimitPerCustomer
    )
      error = "CLAIM_LIMIT_REACHED"
    if (error) {
      receipts.set(key, { campaignId: id, error })
      return respond(error, null, 409)
    }
    // Synchronous mutation is atomic only within this single-process mock.
    const voucher: MockVoucher = {
      id: `V-${crypto.randomUUID()}`,
      campaignId: id,
      campaignTitle: campaign.title,
      merchantName: campaign.merchantName,
      status: "ACTIVE",
      claimedAt: new Date(now()).toISOString(),
      expiresAt: campaign.expiresAt,
      redeemedAt: null,
    }
    campaign.issuedCount += 1
    campaign.remaining -= 1
    campaign.version += 1
    issued.set(`${actor}:${id}`, (issued.get(`${actor}:${id}`) ?? 0) + 1)
    receipts.set(key, { campaignId: id, voucher })
    return respond("CLAIM_CREATED", voucher, 201)
  }

  return { getCampaign, claim }
}
