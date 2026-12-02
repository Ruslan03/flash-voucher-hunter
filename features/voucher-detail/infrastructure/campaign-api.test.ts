import { describe, expect, it, vi } from "vitest"
import { createCampaignApi } from "./campaign-api"
import { campaignData, envelope, voucherData } from "./fixtures"

describe("campaign API positive cases", () => {
  it("loads detail from v1 and maps server time and stock", async () => {
    const transport = vi
      .fn()
      .mockResolvedValue(
        Response.json(envelope("CAMPAIGN_FOUND", campaignData))
      )
    const repository = createCampaignApi({
      baseUrl: "https://backend.example/",
      transport,
    })
    const result = await repository.getCampaign("C-1001")
    expect(result).toMatchObject({
      ok: true,
      value: {
        id: "C-1001",
        remaining: 63,
        minTransaction: 100000,
        state: "live",
        serverTime: Date.parse("2026-11-25T12:02:12+07:00"),
      },
    })
    expect(transport).toHaveBeenCalledWith(
      "https://backend.example/api/v1/campaigns/C-1001",
      expect.objectContaining({
        cache: "no-store",
        headers: { Accept: "application/json" },
      })
    )
  })

  it.each([
    [201, "CLAIM_CREATED"],
    [200, "CLAIM_REPLAYED"],
  ])("accepts %s %s without body or secret QR", async (status, code) => {
    const transport = vi
      .fn()
      .mockResolvedValue(Response.json(envelope(code, voucherData), { status }))
    const repository = createCampaignApi({ transport })
    const result = await repository.claimVoucher(
      "C-1001",
      "claim-intent-123456789"
    )
    expect(result).toMatchObject({
      ok: true,
      value: {
        voucher: { id: "V-5001", campaignId: "C-1001" },
        replayed: code === "CLAIM_REPLAYED",
      },
    })
    const [url, request] = transport.mock.calls[0]
    expect(url).toBe("/api/v1/campaigns/C-1001/claims")
    expect(request).toMatchObject({
      method: "POST",
      credentials: "include",
      headers: {
        Accept: "application/json",
        "Idempotency-Key": "claim-intent-123456789",
      },
    })
    expect(request.body).toBeUndefined()
    expect(request.headers["Content-Type"]).toBeUndefined()
  })
})

describe("campaign API negative cases", () => {
  it.each([
    [400, "REQUEST_INVALID"],
    [401, "UNAUTHENTICATED"],
    [403, "FORBIDDEN"],
    [404, "RESOURCE_NOT_FOUND"],
    [409, "CAMPAIGN_NOT_LIVE"],
    [409, "SOLD_OUT"],
    [409, "CLAIM_LIMIT_REACHED"],
    [409, "IDEMPOTENCY_CONFLICT"],
    [409, "REQUEST_IN_PROGRESS"],
    [429, "RATE_LIMITED"],
    [500, "SERVER_ERROR"],
    [503, "TEMPORARILY_UNAVAILABLE"],
  ])(
    "preserves %s %s rather than reporting sold out for every conflict",
    async (status, code) => {
      const transport = vi
        .fn()
        .mockResolvedValue(
          Response.json(envelope(code, null), {
            status,
            headers: { "Retry-After": "2" },
          })
        )
      const api = createCampaignApi({ transport })
      const result = await api.claimVoucher("C-1001", "claim-intent-123456789")
      expect(result).toMatchObject({
        ok: false,
        error: { code, requestId: "req-test", retryAfterSeconds: 2 },
      })
    }
  )

  it.each([
    [400, "REQUEST_INVALID"],
    [404, "RESOURCE_NOT_FOUND"],
    [429, "RATE_LIMITED"],
    [500, "SERVER_ERROR"],
    [503, "TEMPORARILY_UNAVAILABLE"],
  ])(
    "handles detail %s without dereferencing null data",
    async (status, code) => {
      const api = createCampaignApi({
        transport: vi
          .fn()
          .mockResolvedValue(Response.json(envelope(code, null), { status })),
      })
      expect(await api.getCampaign("C-1001")).toMatchObject({
        ok: false,
        error: { code },
      })
    }
  )

  it.each([
    { ...campaignData, remaining: 101 },
    { ...campaignData, startsAt: "invalid" },
    { ...campaignData, benefit: null },
    { ...campaignData, claimLimitPerCustomer: -1 },
    { ...campaignData, id: "different-campaign" },
    { ...campaignData, participatingOutletIds: null },
  ])("rejects malformed campaign data", async (data) => {
    const api = createCampaignApi({
      transport: vi
        .fn()
        .mockResolvedValue(Response.json(envelope("CAMPAIGN_FOUND", data))),
    })
    expect(await api.getCampaign("C-1001")).toMatchObject({
      ok: false,
      error: { code: "INVALID_RESPONSE" },
    })
  })

  it("rejects malformed voucher or a mismatched success code", async () => {
    const api = createCampaignApi({
      transport: vi
        .fn()
        .mockResolvedValue(
          Response.json(
            envelope("CLAIM_CREATED", {
              ...voucherData,
              campaignId: "different",
            }),
            { status: 201 }
          )
        ),
    })
    expect(
      await api.claimVoucher("C-1001", "claim-intent-123456789")
    ).toMatchObject({ ok: false, error: { code: "INVALID_RESPONSE" } })
  })

  it("handles non-JSON service errors and network failures", async () => {
    const transport = vi
      .fn()
      .mockResolvedValueOnce(
        new Response("upstream failed", {
          status: 503,
          headers: { "Retry-After": "2" },
        })
      )
      .mockRejectedValueOnce(new TypeError("offline"))
    const api = createCampaignApi({ transport })
    expect(await api.getCampaign("C-1001")).toMatchObject({
      ok: false,
      error: { code: "TEMPORARILY_UNAVAILABLE", retryAfterSeconds: 2 },
    })
    expect(
      await api.claimVoucher("C-1001", "claim-intent-123456789")
    ).toMatchObject({ ok: false, error: { code: "NETWORK_ERROR" } })
  })
})
