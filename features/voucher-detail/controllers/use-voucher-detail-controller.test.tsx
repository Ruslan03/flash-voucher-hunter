import { act, cleanup, renderHook, waitFor } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { createCampaignApi } from "../infrastructure/campaign-api"
import { campaignData, envelope, voucherData } from "../infrastructure/fixtures"
import { useVoucherDetailController } from "./use-voucher-detail-controller"

afterEach(() => {
  cleanup()
  sessionStorage.clear()
})

function repository() {
  return createCampaignApi({
    transport: vi
      .fn()
      .mockImplementation(() =>
        Promise.resolve(Response.json(envelope("CAMPAIGN_FOUND", campaignData)))
      ),
  })
}

describe("detail and claim positive workflow", () => {
  it("loads real campaign fields and uses serverTime despite a different browser clock", async () => {
    const actions = repository()
    const { result } = renderHook(() =>
      useVoucherDetailController("C-1001", actions)
    )
    await waitFor(() =>
      expect(result.current.campaign).toMatchObject({
        title: campaignData.title,
      })
    )
    expect(result.current.seconds).toBe(768)
  })

  it("guards double taps, keeps voucher ID, and refetches authoritative stock", async () => {
    const actions = repository()
    const claim = vi
      .spyOn(actions, "claimVoucher")
      .mockResolvedValue({
        ok: true,
        value: {
          replayed: false,
          voucher: {
            id: voucherData.id,
            campaignId: "C-1001",
            title: voucherData.campaignTitle,
            merchantName: voucherData.merchantName,
            status: "active",
            claimedAt: Date.parse(voucherData.claimedAt),
            expiresAt: Date.parse(voucherData.expiresAt),
            redeemedAt: null,
          },
        },
      })
    const { result } = renderHook(() =>
      useVoucherDetailController("C-1001", actions)
    )
    await waitFor(() => expect(result.current.campaign).not.toBeNull())
    await act(async () => {
      await Promise.all([result.current.claim(), result.current.claim()])
    })
    expect(claim).toHaveBeenCalledTimes(1)
    expect(claim.mock.calls[0][1].length).toBeGreaterThanOrEqual(16)
    expect(result.current.receipt).toMatchObject({ voucher: { id: "V-5001" } })
    // Refresh returns the same stock in this fixture; no local guessed decrement.
    expect(result.current.campaign).toMatchObject({ remaining: 63 })
  })
})

describe("claim retry and negative workflow", () => {
  it("reuses the intent after uncertain failure, including a remount", async () => {
    sessionStorage.clear()
    const actions = repository()
    const claim = vi
      .spyOn(actions, "claimVoucher")
      .mockResolvedValue({ ok: false, error: { code: "NETWORK_ERROR" } })
    const first = renderHook(() =>
      useVoucherDetailController("C-1001", actions)
    )
    await waitFor(() => expect(first.result.current.campaign).not.toBeNull())
    await act(async () => {
      await first.result.current.claim()
    })
    const firstKey = claim.mock.calls[0][1]
    first.unmount()
    const second = renderHook(() =>
      useVoucherDetailController("C-1001", actions)
    )
    await waitFor(() => expect(second.result.current.campaign).not.toBeNull())
    await act(async () => {
      await second.result.current.claim()
    })
    expect(claim.mock.calls[1][1]).toBe(firstKey)
    second.unmount()
    sessionStorage.clear()
  })

  it("creates a new intent after a final domain rejection", async () => {
    const actions = repository()
    const claim = vi
      .spyOn(actions, "claimVoucher")
      .mockResolvedValue({ ok: false, error: { code: "CAMPAIGN_NOT_LIVE" } })
    const { result, unmount } = renderHook(() =>
      useVoucherDetailController("C-1001", actions)
    )
    await waitFor(() => expect(result.current.campaign).not.toBeNull())
    await act(async () => {
      await result.current.claim()
    })
    await act(async () => {
      await result.current.refresh()
    })
    await act(async () => {
      await result.current.claim()
    })
    expect(claim.mock.calls[1][1]).not.toBe(claim.mock.calls[0][1])
    unmount()
  })

  it("keeps a successful voucher when the following stock refresh fails", async () => {
    const actions = repository()
    const initial = await actions.getCampaign("C-1001")
    vi.spyOn(actions, "getCampaign")
      .mockResolvedValueOnce(initial)
      .mockResolvedValue({ ok: false, error: { code: "SERVER_ERROR" } })
    vi.spyOn(actions, "claimVoucher").mockResolvedValue({
      ok: true,
      value: {
        replayed: true,
        voucher: {
          id: "V-5001",
          campaignId: "C-1001",
          title: "Lunch Rush",
          merchantName: "Pizza Palazzo",
          status: "active",
          claimedAt: 1,
          expiresAt: 2,
          redeemedAt: null,
        },
      },
    })
    const { result } = renderHook(() =>
      useVoucherDetailController("C-1001", actions)
    )
    await waitFor(() => expect(result.current.campaign).not.toBeNull())
    await act(async () => {
      await result.current.claim()
    })
    expect(result.current.receipt?.voucher.id).toBe("V-5001")
    expect(result.current.detailError?.code).toBe("SERVER_ERROR")
    expect(result.current.claiming).toBe(false)
  })

  it("blocks repeat requests during Retry-After", async () => {
    const actions = repository()
    const claim = vi
      .spyOn(actions, "claimVoucher")
      .mockResolvedValue({
        ok: false,
        error: { code: "RATE_LIMITED", retryAfterSeconds: 2 },
      })
    const { result, unmount } = renderHook(() =>
      useVoucherDetailController("C-1001", actions)
    )
    await waitFor(() => expect(result.current.campaign).not.toBeNull())
    await act(async () => {
      await result.current.claim()
    })
    await act(async () => {
      await result.current.claim()
    })
    expect(claim).toHaveBeenCalledTimes(1)
    unmount()
    sessionStorage.clear()
  })
})
