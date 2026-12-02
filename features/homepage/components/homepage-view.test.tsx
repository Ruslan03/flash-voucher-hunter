import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, expect, it, vi } from "vitest"

import { HOME_CAMPAIGNS } from "@/lib/mock-home-data"
import { useAuthStore, useVoucherStore } from "@/stores"
import { useHomepageStore } from "../store/use-homepage-store"
import { HomepageView } from "./homepage-view"

const { push } = vi.hoisted(() => ({ push: vi.fn() }))
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
  usePathname: () => "/",
}))

const originalHomepage = useHomepageStore.getState()
const originalAuth = useAuthStore.getState()
const originalAuthOptions = useAuthStore.persist.getOptions()
const originalWallet = useVoucherStore.getState()
const claimCampaign = vi.fn(async () => {})
const flashCampaign = HOME_CAMPAIGNS.find(
  (campaign) => campaign.id === "C-1001"
)!
const recommendedCampaign = HOME_CAMPAIGNS.find(
  (campaign) => campaign.id === "C-1003"
)!

beforeEach(() => {
  useAuthStore.persist.setOptions({
    storage: { getItem: () => null, setItem: () => {}, removeItem: () => {} },
  })
  useAuthStore.setState({ user: null, syncSessionCookie: vi.fn() })
  useVoucherStore.setState({
    vouchers: [],
    fetchVouchers: vi.fn(async () => {}),
  })
  useHomepageStore.setState({
    campaigns: [flashCampaign, recommendedCampaign],
    featuredCampaign: flashCampaign,
    merchants: [],
    isLoadingCampaigns: false,
    feedback: null,
    error: null,
    fetchCampaigns: vi.fn(async () => {}),
    claimCampaign,
  })
})

afterEach(() => {
  cleanup()
  useHomepageStore.setState(originalHomepage, true)
  useAuthStore.setState(originalAuth, true)
  useVoucherStore.setState(originalWallet, true)
  useAuthStore.persist.setOptions(originalAuthOptions)
})

it.each([
  ["mobile flash card", flashCampaign, 0],
  ["desktop flash card", flashCampaign, 1],
  ["recommended card", recommendedCampaign, 0],
] as const)(
  "opens voucher detail from %s without requiring sign-in",
  (_name, campaign, index) => {
    render(<HomepageView />)
    const cards = screen.getAllByRole("button", {
      name: new RegExp(campaign.title),
    })
    fireEvent.click(cards[index])
    expect(push).toHaveBeenCalledWith(`/vouchers/${campaign.id}`)
    expect(claimCampaign).not.toHaveBeenCalled()
  }
)

it.each(["Claim voucher", `Claim now · ${flashCampaign.remaining} left`])(
  "opens detail from the featured campaign action %s",
  (name) => {
    render(<HomepageView />)
    fireEvent.click(screen.getByRole("button", { name }))
    expect(push).toHaveBeenCalledWith(`/vouchers/${flashCampaign.id}`)
    expect(claimCampaign).not.toHaveBeenCalled()
  }
)
