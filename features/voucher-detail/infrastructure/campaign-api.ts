import { redirectIfUnauthorized } from "@/lib/api/auth-redirect"
import type { Campaign, CampaignApi, ClaimReceipt, Result } from "../types/api"
import type { Envelope } from "./api-dto"
import { validCampaign, validEnvelope, validVoucher } from "./validate-response"

interface Options {
  baseUrl?: string
  transport?: typeof fetch
}

export function createCampaignApi(options: Options = {}): CampaignApi {
  const baseUrl = (options.baseUrl ?? "").replace(/\/$/, "")
  const transport = options.transport ?? ((...args) => fetch(...args))

  async function request(
    path: string,
    init: RequestInit
  ): Promise<Result<Envelope<unknown>>> {
    let response: Response
    try {
      response = await transport(`${baseUrl}${path}`, {
        ...init,
        credentials: "include",
        cache: "no-store",
        signal: AbortSignal.timeout(15000),
      })
    } catch (error) {
      const code =
        error instanceof DOMException && error.name === "TimeoutError"
          ? "TIMEOUT_ERROR"
          : "NETWORK_ERROR"
      return { ok: false, error: { code } }
    }

    redirectIfUnauthorized(response.status)

    const retryHeader = response.headers.get("Retry-After")
    const retrySeconds = retryHeader === null ? NaN : Number(retryHeader)
    const retryAfterSeconds =
      Number.isFinite(retrySeconds) && retrySeconds >= 0
        ? Math.ceil(retrySeconds)
        : undefined
    const statusCodes: Record<number, string[]> = {
      400: ["REQUEST_INVALID"],
      401: ["UNAUTHENTICATED"],
      403: ["FORBIDDEN"],
      404: ["RESOURCE_NOT_FOUND"],
      409: [
        "CAMPAIGN_NOT_LIVE",
        "SOLD_OUT",
        "CLAIM_LIMIT_REACHED",
        "IDEMPOTENCY_CONFLICT",
        "REQUEST_IN_PROGRESS",
      ],
      429: ["RATE_LIMITED"],
      500: ["SERVER_ERROR"],
      503: ["TEMPORARILY_UNAVAILABLE"],
    }
    let body: unknown
    try {
      body = await response.json()
    } catch {
      const code = statusCodes[response.status]?.[0] ?? "INVALID_RESPONSE"
      return { ok: false, error: { code, retryAfterSeconds } }
    }
    if (!validEnvelope(body))
      return {
        ok: false,
        error: { code: "INVALID_RESPONSE", retryAfterSeconds },
      }
    if (!response.ok) {
      const knownCode = statusCodes[response.status]?.includes(body.code)
      return {
        ok: false,
        error: {
          code:
            knownCode && body.data === null ? body.code : "INVALID_RESPONSE",
          requestId: body.requestId,
          retryAfterSeconds,
        },
      }
    }
    const validSuccess =
      (response.status === 200 &&
        ["CAMPAIGN_FOUND", "CLAIM_REPLAYED"].includes(body.code)) ||
      (response.status === 201 && body.code === "CLAIM_CREATED")
    if (!validSuccess)
      return {
        ok: false,
        error: { code: "INVALID_RESPONSE", requestId: body.requestId },
      }
    return { ok: true, value: body }
  }

  async function getCampaign(id: string): Promise<Result<Campaign>> {
    const result = await request(
      `/api/v1/campaigns/${encodeURIComponent(id)}`,
      {
        headers: { Accept: "application/json" },
      }
    )
    if (!result.ok) return result
    const body = result.value
    const data = body.data
    if (body.code !== "CAMPAIGN_FOUND" || !validCampaign(data, id)) {
      return {
        ok: false,
        error: { code: "INVALID_RESPONSE", requestId: body.requestId },
      }
    }
    const state =
      data.state === "SOLD_OUT"
        ? "sold-out"
        : (data.state.toLowerCase() as Campaign["state"])
    return {
      ok: true,
      value: {
        id: data.id,
        merchantId: data.merchantId,
        merchantName: data.merchantName,
        category: data.category,
        title: data.title,
        benefitLabel: data.benefit.label,
        benefitConditions: data.benefit.conditions,
        minTransaction: data.minTransactionIdr,
        allocation: data.allocation,
        issuedCount: data.issuedCount,
        remaining: data.remaining,
        startsAt: Date.parse(data.startsAt),
        endsAt: Date.parse(data.endsAt),
        expiresAt: Date.parse(data.expiresAt),
        state,
        claimLimit: data.claimLimitPerCustomer,
        outletIds: data.participatingOutletIds,
        terms: data.terms,
        version: data.version,
        serverTime: Date.parse(body.serverTime),
      },
    }
  }

  async function claimVoucher(
    id: string,
    key: string
  ): Promise<Result<ClaimReceipt>> {
    const result = await request(
      `/api/v1/campaigns/${encodeURIComponent(id)}/claims`,
      {
        method: "POST",
        headers: { Accept: "application/json", "Idempotency-Key": key },
      }
    )
    if (!result.ok) return result
    const body = result.value
    const data = body.data
    if (
      !["CLAIM_CREATED", "CLAIM_REPLAYED"].includes(body.code) ||
      !validVoucher(data, id)
    ) {
      return {
        ok: false,
        error: { code: "INVALID_RESPONSE", requestId: body.requestId },
      }
    }
    return {
      ok: true,
      value: {
        replayed: body.code === "CLAIM_REPLAYED",
        voucher: {
          id: data.id,
          campaignId: data.campaignId,
          title: data.campaignTitle,
          merchantName: data.merchantName,
          status:
            data.status.toLowerCase() as ClaimReceipt["voucher"]["status"],
          claimedAt: Date.parse(data.claimedAt),
          expiresAt: Date.parse(data.expiresAt),
          redeemedAt: data.redeemedAt ? Date.parse(data.redeemedAt) : null,
        },
      },
    }
  }

  return { getCampaign, claimVoucher }
}

export const campaignApi = createCampaignApi({
  baseUrl: process.env.NEXT_PUBLIC_API_BASE_URL,
})
