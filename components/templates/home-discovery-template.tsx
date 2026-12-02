"use client"

import * as React from "react"
import { AlertCircle, CheckCircle2, X } from "lucide-react"

import { CategoryPills } from "@/components/molecules/category-pills"
import { FlashAlertsBanner } from "@/components/organisms/flash-alerts-banner"
import { FlashDealsSection } from "@/components/organisms/flash-deals-section"
import { HomeHeroSection } from "@/components/organisms/home-hero-section"
import { MobileBottomNav } from "@/components/organisms/mobile-bottom-nav"
import { PopularMerchantsSection } from "@/components/organisms/popular-merchants-section"
import { RecommendedVouchersSection } from "@/components/organisms/recommended-vouchers-section"
import { SiteHeader } from "@/components/organisms/site-header"
import {
  HOME_CATEGORIES,
  type MockCampaign,
  type MockMerchant,
} from "@/lib/mock-home-data"
import { cn } from "@/lib/utils"
import { useAuthStore, useDiscoveryStore, useVoucherStore } from "@/stores"

interface FeedbackBanner {
  type: "success" | "error"
  message: string
}

export function HomeDiscoveryTemplate() {
  const user = useAuthStore((s) => s.user)
  const query = useDiscoveryStore((s) => s.query)
  const category = useDiscoveryStore((s) => s.category)
  const location = useDiscoveryStore((s) => s.location)
  const setQuery = useDiscoveryStore((s) => s.setQuery)
  const setCategory = useDiscoveryStore((s) => s.setCategory)
  const setLocation = useDiscoveryStore((s) => s.setLocation)
  const resetFilters = useDiscoveryStore((s) => s.resetFilters)

  const vouchers = useVoucherStore((s) => s.vouchers)
  const fetchVouchers = useVoucherStore((s) => s.fetchVouchers)
  const claimCampaign = useVoucherStore((s) => s.claimCampaign)

  const [campaigns, setCampaigns] = React.useState<MockCampaign[]>([])
  const [featuredCampaign, setFeaturedCampaign] =
    React.useState<MockCampaign | null>(null)
  const [merchants, setMerchants] = React.useState<MockMerchant[]>([])
  const [isLoadingCampaigns, setIsLoadingCampaigns] = React.useState(true)
  const [selectedMerchant, setSelectedMerchant] = React.useState<string | null>(
    null
  )
  const [feedback, setFeedback] = React.useState<FeedbackBanner | null>(null)

  const claimedIds = React.useMemo(
    () => new Set(vouchers.map((v) => v.campaignId)),
    [vouchers]
  )

  // Initial load for merchants & customer vouchers via Next.js API routes
  React.useEffect(() => {
    let active = true

    async function loadInitial() {
      try {
        const res = await fetch("/api/merchants", { cache: "no-store" })
        if (res.ok && active) {
          const data: { merchants: MockMerchant[] } = await res.json()
          setMerchants(data.merchants)
        }
      } catch {
        // Keep empty list on network failure
      }
    }

    void loadInitial()
    void fetchVouchers()

    return () => {
      active = false
    }
  }, [fetchVouchers])

  // Fetch filtered campaigns from /api/campaigns whenever filters change
  React.useEffect(() => {
    const controller = new AbortController()
    const timeoutId = window.setTimeout(async () => {
      setIsLoadingCampaigns(true)
      try {
        const params = new URLSearchParams()
        if (query.trim()) params.set("q", query.trim())
        if (category && category !== "All") params.set("category", category)
        if (selectedMerchant) params.set("merchant", selectedMerchant)

        const qs = params.toString()
        const url = qs ? `/api/campaigns?${qs}` : "/api/campaigns"
        const res = await fetch(url, {
          signal: controller.signal,
          cache: "no-store",
        })
        if (!res.ok) throw new Error("Failed to load campaigns")

        const data: {
          campaigns: MockCampaign[]
          featuredCampaign: MockCampaign | null
        } = await res.json()

        setCampaigns(data.campaigns)
        if (data.featuredCampaign) {
          setFeaturedCampaign(data.featuredCampaign)
        }
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setFeedback({
            type: "error",
            message: "Unable to load campaigns from API.",
          })
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoadingCampaigns(false)
        }
      }
    }, query ? 200 : 0)

    return () => {
      window.clearTimeout(timeoutId)
      controller.abort()
    }
  }, [query, category, selectedMerchant])

  const flashDeals = React.useMemo(
    () => campaigns.filter((c) => c.section === "flash"),
    [campaigns]
  )

  const recommendedDeals = React.useMemo(
    () => campaigns.filter((c) => c.section === "recommended"),
    [campaigns]
  )

  const handleClaimCampaign = React.useCallback(
    async (campaign: MockCampaign) => {
      const result = await claimCampaign(campaign.id)
      if (!result.ok) {
        setFeedback({
          type: "error",
          message: result.error ?? "Unable to claim voucher.",
        })
        return
      }

      if (result.campaign) {
        const updated = result.campaign
        setCampaigns((prev) =>
          prev.map((item) => (item.id === updated.id ? updated : item))
        )
        setFeaturedCampaign((prev) =>
          prev && prev.id === updated.id ? updated : prev
        )
      }

      setFeedback({
        type: "success",
        message: `Claimed "${campaign.title}" (${result.voucher?.code})!`,
      })
    },
    [claimCampaign]
  )

  const handleResetAll = React.useCallback(() => {
    resetFilters()
    setSelectedMerchant(null)
  }, [resetFilters])

  const handleToggleMerchant = React.useCallback((merchantName: string) => {
    setSelectedMerchant((prev) =>
      prev === merchantName ? null : merchantName
    )
  }, [])

  const scrollToDeals = React.useCallback(() => {
    document
      .getElementById("flash-deals")
      ?.scrollIntoView({ behavior: "smooth" })
  }, [])

  const activeFilterLabel =
    selectedMerchant ?? (category !== "All" ? category : null)

  return (
    <div className="min-h-svh bg-background pb-24 text-foreground md:pb-12">
      <SiteHeader
        query={query}
        location={location}
        userInitials={user?.initials ?? "RW"}
        onQueryChange={setQuery}
        onLocationChange={setLocation}
        onOpenFilters={scrollToDeals}
      />

      {/* Responsive Hero + Category Ordering (A1 desktop vs B1 mobile) */}
      <div className="flex flex-col">
        <div className="order-2 md:order-1">
          {featuredCampaign ? (
            <HomeHeroSection
              featuredCampaign={featuredCampaign}
              query={query}
              location={location}
              isClaimed={claimedIds.has(featuredCampaign.id)}
              onQueryChange={setQuery}
              onLocationChange={setLocation}
              onSearchSubmit={scrollToDeals}
              onClaimFeatured={handleClaimCampaign}
            />
          ) : (
            <div className="bg-hero-gradient h-44 w-full animate-pulse md:h-96" />
          )}
        </div>

        <div className="order-1 mx-auto w-full max-w-7xl px-4 pt-3 md:order-2 md:px-6 md:pt-6">
          <CategoryPills
            categories={HOME_CATEGORIES}
            activeCategory={category}
            onSelect={setCategory}
            onOpenFilters={scrollToDeals}
          />
        </div>
      </div>

      {/* Main Content Sections */}
      <main className="mx-auto mt-6 flex max-w-7xl flex-col gap-9 px-4 md:mt-8 md:gap-10 md:px-6">
        {feedback && (
          <div
            role="status"
            className={cn(
              "flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-medium",
              feedback.type === "success"
                ? "border-success/30 bg-success-subtle text-status-active"
                : "border-destructive/30 bg-status-rejected-bg text-status-rejected"
            )}
          >
            <div className="flex items-center gap-2">
              {feedback.type === "success" ? (
                <CheckCircle2 className="size-4 shrink-0" />
              ) : (
                <AlertCircle className="size-4 shrink-0" />
              )}
              <span>{feedback.message}</span>
            </div>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              aria-label="Dismiss message"
              className="rounded-md p-1 hover:bg-black/5"
            >
              <X className="size-4" />
            </button>
          </div>
        )}

        {isLoadingCampaigns && campaigns.length === 0 ? (
          <section className="space-y-4">
            <div className="h-6 w-52 animate-pulse rounded-lg bg-muted" />
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <div
                  key={index}
                  className="h-72 animate-pulse rounded-2xl bg-card shadow-card"
                />
              ))}
            </div>
          </section>
        ) : (
          <FlashDealsSection
            campaigns={flashDeals}
            claimedIds={claimedIds}
            activeFilterLabel={activeFilterLabel}
            onResetFilters={handleResetAll}
            onSelectCampaign={handleClaimCampaign}
          />
        )}

        <PopularMerchantsSection
          merchants={merchants}
          selectedMerchantName={selectedMerchant}
          onSelectMerchant={handleToggleMerchant}
          onViewAll={() => setSelectedMerchant(null)}
        />

        <RecommendedVouchersSection
          campaigns={recommendedDeals}
          claimedIds={claimedIds}
          onSelectCampaign={handleClaimCampaign}
        />

        <FlashAlertsBanner />
      </main>

      <MobileBottomNav />
    </div>
  )
}
