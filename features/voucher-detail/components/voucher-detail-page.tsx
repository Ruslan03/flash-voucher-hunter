"use client"

import { useState } from "react"
import Link from "next/link"
import { ChevronRight, Star } from "lucide-react"
import { Badge } from "@/components/atoms/badge"
import { MerchantAvatar } from "@/components/atoms/merchant-avatar"
import { SiteHeader } from "@/components/organisms/site-header"
import type { VoucherDetail } from "../types"
import { CampaignStatus } from "./campaign-status"
import { ClaimActionCard, type ClaimButtonProps } from "./claim-action-card"
import { CountdownTiles } from "./countdown-tiles"
import { MerchantSummaryCard } from "./merchant-summary-card"
import { MobileClaimBar } from "./mobile-claim-bar"
import { MobilePromotionSummary, PromotionDetails } from "./promotion-details"
import { StockMeter } from "./stock-meter"
import { TermsChecklist } from "./terms-checklist"
import { VoucherHero } from "./voucher-hero"

interface Props {
  campaign: VoucherDetail
  seconds: number
  claim: ClaimButtonProps
  feedback?: React.ReactNode
}

export function VoucherDetailPage({
  campaign,
  seconds,
  claim,
  feedback,
}: Props) {
  const [query, setQuery] = useState("")
  const [location, setLocation] = useState("Jakarta Selatan")
  const [favorite, setFavorite] = useState(false)
  const [shareNotice, setShareNotice] = useState("")

  async function share() {
    try {
      if (navigator.share) {
        await navigator.share({
          title: campaign.title,
          url: window.location.href,
        })
      } else {
        await navigator.clipboard.writeText(window.location.href)
        setShareNotice("Promotion link copied.")
      }
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        setShareNotice("Unable to share. Copy the URL from your browser.")
      }
    }
  }

  const actions = {
    favorite,
    onFavorite: () => setFavorite((value) => !value),
    onShare: () => void share(),
  }
  return (
    <div className="min-h-svh pb-28 md:pb-12">
      <div className="hidden md:block">
        <SiteHeader
          query={query}
          location={location}
          userInitials="RW"
          onQueryChange={setQuery}
          onLocationChange={setLocation}
        />
      </div>
      <main className="mx-auto max-w-7xl md:px-6">
        <h1 className="sr-only hidden md:block">{campaign.title}</h1>
        <nav
          aria-label="Breadcrumb"
          className="hidden items-center gap-2 py-5 text-xs text-muted-foreground md:flex"
        >
          <Link href="/" className="hover:text-primary">
            Home
          </Link>
          <ChevronRight className="size-3" />
          <a href="#merchant-details" className="hover:text-primary">
            {campaign.merchantName}
          </a>
          <ChevronRight className="size-3" />
          <span aria-current="page" className="font-bold text-foreground">
            {campaign.title}
          </span>
        </nav>
        <div className="grid items-start gap-6 md:grid-cols-[minmax(0,2.1fr)_minmax(300px,1fr)]">
          <div className="min-w-0">
            <VoucherHero campaign={campaign} {...actions} />
            <div className="relative -mt-5 space-y-5 rounded-t-3xl bg-card px-5 pt-5 pb-6 md:mt-5 md:rounded-none md:bg-transparent md:p-0">
              <section className="space-y-4 md:hidden">
                <div className="flex items-center justify-between gap-2">
                  <CampaignStatus status={campaign.status} />
                  <Badge
                    variant="discount"
                    className="rounded-lg text-sm shadow-sm"
                  >
                    {campaign.discountBadge}
                  </Badge>
                </div>
                <h1 className="text-2xl leading-tight font-extrabold">
                  {campaign.title}
                </h1>
                <div className="flex items-center gap-2 text-sm">
                  <MerchantAvatar
                    initials={campaign.merchantInitials}
                    tone={campaign.merchantTone}
                    size="sm"
                    shape="square"
                  />
                  <span className="font-medium text-muted-foreground">
                    {campaign.merchantName}
                  </span>
                  {campaign.rating && (
                    <span className="flex items-center gap-1 rounded-full bg-warning-subtle px-2 text-xs font-bold text-brand-orange">
                      <Star className="size-3 fill-current" />
                      {campaign.rating}
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-between gap-2 rounded-2xl bg-secondary/40 p-3">
                  <p className="text-xs text-muted-foreground">
                    Campaign{" "}
                    {campaign.status === "upcoming" ? "opens" : "closes"} in
                    <br />
                    <span className="tabular-metrics">
                      {campaign.campaignPeriod}
                    </span>
                  </p>
                  <CountdownTiles seconds={seconds} />
                </div>
                <StockMeter
                  remaining={campaign.remaining}
                  allocation={campaign.allocation}
                />
              </section>
              <MobilePromotionSummary campaign={campaign} />
              <div className="hidden md:grid md:grid-cols-[1fr_1.1fr] md:items-start md:gap-4">
                <div className="space-y-4">
                  <PromotionDetails campaign={campaign} />
                  <MerchantSummaryCard campaign={campaign} />
                </div>
                <TermsChecklist terms={campaign.terms} />
              </div>
              <div className="space-y-5 md:hidden">
                <TermsChecklist terms={campaign.terms} />
                <MerchantSummaryCard
                  campaign={campaign}
                  id="merchant-details-mobile"
                />
              </div>
            </div>
          </div>
          <aside
            aria-label="Claim voucher"
            className="hidden self-stretch md:block"
          >
            <ClaimActionCard
              campaign={campaign}
              seconds={seconds}
              claim={claim}
              {...actions}
            />
          </aside>
        </div>
        <div className="px-5 md:px-0">{feedback}</div>
        {shareNotice && (
          <p role="status" className="p-5 text-sm">
            {shareNotice}
          </p>
        )}
      </main>
      <MobileClaimBar discount={campaign.discountValue} claim={claim} />
    </div>
  )
}
