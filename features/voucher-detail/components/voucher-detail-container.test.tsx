import React from "react"
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, expect, it, vi } from "vitest"
import { createCampaignApi } from "../infrastructure/campaign-api"
import { campaignData, envelope, voucherData } from "../infrastructure/fixtures"
import { VoucherDetailContainer } from "./voucher-detail-container"

afterEach(() => {
  cleanup()
  sessionStorage.clear()
})

it("renders API detail and a confirmed claim rather than a simulated voucher", async () => {
  const transport = vi.fn().mockImplementation((_url, init) => {
    if (init.method === "POST")
      return Promise.resolve(
        Response.json(envelope("CLAIM_CREATED", voucherData), { status: 201 })
      )
    return Promise.resolve(
      Response.json(envelope("CAMPAIGN_FOUND", campaignData))
    )
  })
  const actions = createCampaignApi({ transport })
  render(<VoucherDetailContainer campaignId="C-1001" actions={actions} />)
  expect(screen.getByText("Loading campaign...")).toBeTruthy()
  await screen.findAllByText(campaignData.title)
  fireEvent.click(screen.getAllByRole("button", { name: "Claim voucher" })[0])
  expect(await screen.findByText(/Voucher V-5001 has been issued/)).toBeTruthy()
  expect(screen.queryByText(/UI preview/)).toBeNull()
  expect(screen.queryByText("2,100 reviews")).toBeNull()
})

it.each([
  ["UNAUTHENTICATED", /Sign in to claim/],
  ["SOLD_OUT", /All vouchers have been issued/],
  ["CLAIM_LIMIT_REACHED", /claim limit/],
  ["REQUEST_IN_PROGRESS", /still being processed/],
])("shows distinct %s feedback", async (code, message) => {
  const transport = vi
    .fn()
    .mockImplementation((_url, init) =>
      Promise.resolve(
        init.method === "POST"
          ? Response.json(envelope(code, null), {
              status: code === "UNAUTHENTICATED" ? 401 : 409,
            })
          : Response.json(envelope("CAMPAIGN_FOUND", campaignData))
      )
    )
  const actions = createCampaignApi({ transport })
  render(<VoucherDetailContainer campaignId="C-1001" actions={actions} />)
  await screen.findAllByText(campaignData.title)
  fireEvent.click(screen.getAllByRole("button", { name: "Claim voucher" })[0])
  expect(await screen.findByText(message)).toBeTruthy()
})

it("shows a campaign-not-found screen instead of mock content", async () => {
  const actions = createCampaignApi({
    transport: vi
      .fn()
      .mockResolvedValue(
        Response.json(envelope("RESOURCE_NOT_FOUND", null), { status: 404 })
      ),
  })
  render(<VoucherDetailContainer campaignId="missing" actions={actions} />)
  expect(await screen.findByText("Campaign not found")).toBeTruthy()
  expect(screen.queryByRole("button", { name: "Claim voucher" })).toBeNull()
})
