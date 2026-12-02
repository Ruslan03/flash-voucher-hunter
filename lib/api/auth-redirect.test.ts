import { afterEach, expect, it, vi } from "vitest"

import { createCampaignApi } from "@/features/voucher-detail/infrastructure/campaign-api"
import { ApiClient } from "./client"

afterEach(() => vi.unstubAllGlobals())

it.each(["shared API client", "campaign API client"])(
  "redirects 401 to demo-login through the %s",
  async (client) => {
    const replace = vi.fn()
    vi.stubGlobal("window", { location: { pathname: "/my-vouchers", replace } })
    const transport = vi.fn().mockResolvedValue(
      Response.json(
        {
          code: "UNAUTHENTICATED",
          message: "Sign in to continue.",
          data: null,
          requestId: "req-login",
          serverTime: new Date().toISOString(),
        },
        { status: 401 }
      )
    )
    vi.stubGlobal("fetch", transport)

    if (client === "shared API client") {
      await new ApiClient().request("/me/vouchers")
    } else {
      await createCampaignApi({ transport }).claimVoucher(
        "C-1001",
        "claim-intent-123456789"
      )
    }
    expect(replace).toHaveBeenCalledWith("/demo-login")
  }
)
