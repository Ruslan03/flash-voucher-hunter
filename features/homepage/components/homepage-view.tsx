"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { AlertCircle, CheckCircle2, X } from "lucide-react"

import { CategoryPills } from "@/components/molecules/category-pills"
import { MobileBottomNav } from "@/components/organisms/mobile-bottom-nav"
import { SiteHeader } from "@/components/organisms/site-header"
import { HOME_CATEGORIES, type MockCampaign } from "@/lib/mock-home-data"
import { cn } from "@/lib/utils"
import { useAuthStore, useVoucherStore } from "@/stores"
import { useHomepageStore } from "../store/use-homepage-store"
import type { HomepageFeedback } from "../types"
import { FlashAlertsBanner } from "./flash-alerts-banner"
import { FlashDealsSection } from "./flash-deals-section"
import { HomeHeroSection } from "./home-hero-section"
import { PopularMerchantsSection } from "./popular-merchants-section"
import { RecommendedVouchersSection } from "./recommended-vouchers-section"

export function HomepageView() {
  const router = useRouter()
  const user = useAuthStore((s) => s.user)
  const syncSessionCookie = useAuthStore((s) => s.syncSessionCookie)

  const query = useHomepageStore((s) => s.query)
  const category = useHomepageStore((s) => s.category)
  const location = useHomepageStore((s) => s.location)
  const campaigns = useHomepageStore((s) => s.campaigns)
  const featuredCampaign = useHomepageStore((s) => s.featuredCampaign)
  const merchants = useHomepageStore((s) => s.merchants)
  const selectedMerchantId = useHomepageStore((s) => s.selectedMerchantId)
  const selectedMerchantName = useHomepageStore((s) => s.selectedMerchantName)
  const isLoadingCampaigns = useHomepageStore((s) => s.isLoadingCampaigns)
  const error = useHomepageStore((s) => s.error)
  const feedback = useHomepageStore((s) => s.feedback)
  const setQuery = useHomepageStore((s) => s.setQuery)
  const setCategory = useHomepageStore((s) => s.setCategory)
  const setLocation = useHomepageStore((s) => s.setLocation)
  const toggleMerchantByName = useHomepageStore((s) => s.toggleMerchantByName)
  const clearSelectedMerchant = useHomepageStore((s) => s.clearSelectedMerchant)
  const resetFilters = useHomepageStore((s) => s.resetFilters)
  const dismissFeedback = useHomepageStore((s) => s.dismissFeedback)
  const fetchCampaigns = useHomepageStore((s) => s.fetchCampaigns)

  const vouchers = useVoucherStore((s) => s.vouchers)
  const fetchVouchers = useVoucherStore((s) => s.fetchVouchers)

  const claimedIds = React.useMemo(
    () => new Set(vouchers.map((v) => v.campaignId)),
    [vouchers]
  )

  React.useEffect(() => {
    syncSessionCookie()
    void fetchVouchers()
  }, [syncSessionCookie, fetchVouchers, user?.id])

  React.useEffect(() => {
    const controller = new AbortController()
    const timeoutId = window.setTimeout(
      () => {
        void fetchCampaigns({ signal: controller.signal })
      },
      query ? 200 : 0
    )

    return () => {
      window.clearTimeout(timeoutId)
      controller.abort()
    }
  }, [query, category, selectedMerchantId, fetchCampaigns])

  const flashDeals = React.useMemo(
    () => campaigns.filter((c) => c.section === "flash"),
    [campaigns]
  )

  const recommendedDeals = React.useMemo(
    () => campaigns.filter((c) => c.section === "recommended"),
    [campaigns]
  )

  const openCampaignDetail = React.useCallback(
    (campaign: MockCampaign) => {
      router.push(`/vouchers/${encodeURIComponent(campaign.id)}`)
    },
    [router]
  )

  const scrollToDeals = React.useCallback(() => {
    document
      .getElementById("flash-deals")
      ?.scrollIntoView({ behavior: "smooth" })
  }, [])

  const activeFilterLabel =
    selectedMerchantName ?? (category !== "All" ? category : null)

  const activeBanner: HomepageFeedback | null =
    feedback ?? (error ? { type: "error", message: error } : null)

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
              onClaimFeatured={openCampaignDetail}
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
        {activeBanner && (
          <div
            role="status"
            className={cn(
              "flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-medium",
              activeBanner.type === "success"
                ? "border-success/30 bg-success-subtle text-status-active"
                : "border-destructive/30 bg-status-rejected-bg text-status-rejected"
            )}
          >
            <div className="flex items-center gap-2">
              {activeBanner.type === "success" ? (
                <CheckCircle2 className="size-4 shrink-0" />
              ) : (
                <AlertCircle className="size-4 shrink-0" />
              )}
              <span>{activeBanner.message}</span>
            </div>
            <button
              type="button"
              onClick={dismissFeedback}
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
            onResetFilters={resetFilters}
            onSelectCampaign={openCampaignDetail}
          />
        )}

        <PopularMerchantsSection
          merchants={merchants}
          selectedMerchantName={selectedMerchantName}
          onSelectMerchant={toggleMerchantByName}
          onViewAll={clearSelectedMerchant}
        />

        <RecommendedVouchersSection
          campaigns={recommendedDeals}
          claimedIds={claimedIds}
          onSelectCampaign={openCampaignDetail}
        />

        <FlashAlertsBanner />
      </main>

      <MobileBottomNav />
    </div>
  )
}
