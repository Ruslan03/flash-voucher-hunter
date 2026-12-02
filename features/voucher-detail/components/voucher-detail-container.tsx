"use client"

import Link from "next/link"
import { Button } from "@/components/atoms/button"
import { useVoucherDetailController } from "../controllers/use-voucher-detail-controller"
import { errorMessage } from "../controllers/error-message"
import { toVoucherDetail } from "../controllers/to-voucher-detail"
import type { CampaignApi } from "../types/api"
import { VoucherDetailPage } from "./voucher-detail-page"

export function VoucherDetailContainer({
  campaignId,
  actions,
}: {
  campaignId: string
  actions?: CampaignApi
}) {
  const controller = useVoucherDetailController(campaignId, actions)
  const {
    campaign,
    loading,
    refreshing,
    receipt,
    claiming,
    seconds,
    detailError,
    claimError,
    detailRetrySeconds,
    claimRetrySeconds,
  } = controller
  const refreshButton = (
    <Button
      variant="outline"
      onClick={() => void controller.refresh()}
      disabled={refreshing || detailRetrySeconds > 0}
    >
      {refreshing
        ? "Refreshing..."
        : detailRetrySeconds > 0
          ? `Retry in ${detailRetrySeconds}s`
          : "Refresh campaign"}
    </Button>
  )

  if (loading)
    return (
      <main className="mx-auto max-w-7xl p-6" role="status">
        Loading campaign...
      </main>
    )
  if (!campaign) {
    const notFound = detailError?.code === "RESOURCE_NOT_FOUND"
    return (
      <main className="mx-auto max-w-xl space-y-4 p-6">
        <h1 className="text-2xl">
          {notFound ? "Campaign not found" : "Unable to load campaign"}
        </h1>
        <p role="alert">
          {detailError ? errorMessage(detailError) : "Campaign unavailable."}
        </p>
        {!notFound && refreshButton}
        <Link href="/" className="block font-semibold text-primary">
          Back to discovery
        </Link>
      </main>
    )
  }

  let label = "Claim voucher"
  const claimed = receipt !== null
  const completed = claimed && campaign.claimLimit === 1
  if (claiming) label = "Claiming..."
  else if (claimRetrySeconds > 0) label = `Retry in ${claimRetrySeconds}s`
  else if (controller.pending) label = "Retry claim"
  else if (completed) label = "Voucher claimed"
  else if (claimed) label = "Claim another voucher"
  else if (campaign.state === "upcoming") label = "Coming soon"
  else if (campaign.state === "ended") label = "Campaign ended"
  else if (campaign.state === "sold-out") label = "Sold out"
  else if (claimError?.code === "CLAIM_LIMIT_REACHED")
    label = "Claim limit reached"

  const returnTo = encodeURIComponent(`/vouchers/${campaignId}`)
  const loginPath = process.env.NEXT_PUBLIC_API_BASE_URL
    ? "/login"
    : "/demo-login"

  return (
    <VoucherDetailPage
      campaign={toVoucherDetail(campaign)}
      seconds={seconds}
      claim={{
        claiming,
        claimed,
        disabled: !controller.canClaim || completed,
        label,
        onClaim: () => void controller.claim(),
      }}
      feedback={
        <div className="mt-4 space-y-3">
          {receipt && (
            <div
              role="status"
              className="rounded-xl border border-success/30 bg-success-subtle p-4 text-sm text-status-active"
            >
              <p>
                Voucher {receipt.voucher.id} has been issued. Open My Vouchers
                for its current status and QR.
              </p>
              <Link
                href="/my-vouchers"
                className="mt-2 inline-block font-bold underline"
              >
                View in My Vouchers
              </Link>
            </div>
          )}
          {claimError && (
            <div
              role="alert"
              className="space-y-2 rounded-xl border border-destructive/30 bg-status-rejected-bg p-4 text-sm text-status-rejected"
            >
              <p>{errorMessage(claimError)}</p>
              {claimError.code === "UNAUTHENTICATED" && (
                <Link
                  href={`${loginPath}?returnTo=${returnTo}`}
                  className="inline-block font-bold underline"
                >
                  Sign in
                </Link>
              )}
              {claimError.requestId && (
                <p className="text-xs">Reference: {claimError.requestId}</p>
              )}
            </div>
          )}
          {detailError && (
            <p role="alert" className="text-sm text-status-rejected">
              Campaign details could not be refreshed.{" "}
              {errorMessage(detailError)}
            </p>
          )}
          {(detailError || claimError) && refreshButton}
        </div>
      }
    />
  )
}
