// @vitest-environment node
import { describe, expect, it } from "vitest"
import { createMockVoucherApi } from "./mock-voucher-api"

const now = () => Date.parse("2026-12-02T12:02:12+07:00")
function claimRequest(
  key = "intent-1234567890123456",
  session = "demo-customer-rani"
) {
  return new Request("http://localhost:3000/api/v1/campaigns/C-1001/claims", {
    method: "POST",
    headers: {
      Origin: "http://localhost:3000",
      Cookie: `fvh_session=${session}`,
      "Idempotency-Key": key,
    },
  })
}

describe("mock contract positive cases", () => {
  it("public detail returns the complete envelope and consistent inventory", async () => {
    const api = createMockVoucherApi(now)
    const response = api.getCampaign("C-1001")
    expect(response.status).toBe(200)
    const body = await response.json()
    expect(body).toMatchObject({
      code: "CAMPAIGN_FOUND",
      data: {
        id: "C-1001",
        remaining: 63,
        issuedCount: 37,
        allocation: 100,
        state: "LIVE",
      },
    })
    expect(Date.parse(body.serverTime)).toBe(now())
  })
  it("issues once and replays the same voucher without decrementing again", async () => {
    const api = createMockVoucherApi(now)
    const first = api.claim(claimRequest(), "C-1001")
    const replay = api.claim(claimRequest(), "C-1001")
    expect(first.status).toBe(201)
    expect(replay.status).toBe(200)
    const firstBody = await first.json()
    const replayBody = await replay.json()
    expect(firstBody.code).toBe("CLAIM_CREATED")
    expect(replayBody.code).toBe("CLAIM_REPLAYED")
    expect(replayBody.data).toEqual(firstBody.data)
    expect(firstBody.data).not.toHaveProperty("code")
    expect((await api.getCampaign("C-1001").json()).data.remaining).toBe(62)
  })
})

it("accepts an empty streamed POST body from a route handler", () => {
  const api = createMockVoucherApi(now)
  const base = claimRequest()
  const request = new Request(base.url, {
    method: "POST",
    headers: base.headers,
    body: "",
  })
  expect(api.claim(request, "C-1001").status).toBe(201)
})

describe("mock contract negative cases", () => {
  it("returns 404 for missing campaigns", async () => {
    const api = createMockVoucherApi(now)
    expect(api.getCampaign("missing").status).toBe(404)
  })
  it("requires customer session, trusted Origin and a valid key", async () => {
    const api = createMockVoucherApi(now)
    const cases = [
      {
        cookie: "",
        origin: "http://localhost:3000",
        key: "intent-1234567890123456",
        status: 401,
      },
      {
        cookie: "fvh_session=demo-merchant-dewi",
        origin: "http://localhost:3000",
        key: "intent-1234567890123456",
        status: 403,
      },
      {
        cookie: "fvh_session=demo-customer-rani",
        origin: "https://evil.example",
        key: "intent-1234567890123456",
        status: 403,
      },
      {
        cookie: "fvh_session=demo-customer-rani",
        origin: "http://localhost:3000",
        key: "short",
        status: 400,
      },
    ]
    for (const item of cases) {
      const request = new Request(
        "http://localhost:3000/api/v1/campaigns/C-1001/claims",
        {
          method: "POST",
          headers: {
            Cookie: item.cookie,
            Origin: item.origin,
            "Idempotency-Key": item.key,
          },
        }
      )
      expect(api.claim(request, "C-1001").status).toBe(item.status)
    }
    expect((await api.getCampaign("C-1001").json()).data.remaining).toBe(63)
  })
  it("separates per-customer limits from idempotency and detects cross-path key reuse", async () => {
    const api = createMockVoucherApi(now)
    api.claim(claimRequest(), "C-1001")
    const limited = await api
      .claim(claimRequest("different-intent-12345678"), "C-1001")
      .json()
    expect(limited.code).toBe("CLAIM_LIMIT_REACHED")
    expect((await api.claim(claimRequest(), "C-1002").json()).code).toBe(
      "IDEMPOTENCY_CONFLICT"
    )
  })
  it("rejects upcoming and ended campaigns while retaining unissued stock", async () => {
    let current = now()
    const api = createMockVoucherApi(() => current)
    expect((await api.claim(claimRequest(), "C-1003").json()).code).toBe(
      "CAMPAIGN_NOT_LIVE"
    )
    current += 900000
    expect(
      (await api.claim(claimRequest("ended-intent-123456789"), "C-1001").json())
        .code
    ).toBe("CAMPAIGN_NOT_LIVE")
    const campaign = (await api.getCampaign("C-1001").json()).data
    expect(campaign.state).toBe("ENDED")
    expect(campaign.remaining).toBe(63)
  })
  it("never oversells during simultaneous mock claims", async () => {
    const api = createMockVoucherApi(now)
    const responses = await Promise.all(
      Array.from({ length: 220 }, (_, i) =>
        api.claim(
          claimRequest(`parallel-intent-${String(i).padStart(8, "0")}`),
          "C-1002"
        )
      )
    )
    expect(
      responses.filter((response) => response.status === 201)
    ).toHaveLength(212)
    expect(
      responses.filter((response) => response.status === 409)
    ).toHaveLength(8)
    const campaign = (await api.getCampaign("C-1002").json()).data
    expect(campaign.remaining).toBe(0)
    expect(campaign.issuedCount).toBe(500)
  })
})
