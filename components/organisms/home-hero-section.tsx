"use client"

import * as React from "react"
import { Check, Zap } from "lucide-react"

import { Badge } from "@/components/atoms/badge"
import { Button } from "@/components/atoms/button"
import { Card } from "@/components/atoms/card"
import { DealArtwork } from "@/components/atoms/deal-artwork"
import { MerchantAvatar } from "@/components/atoms/merchant-avatar"
import { Progress } from "@/components/atoms/progress"
import { HeroSearchBar } from "@/components/molecules/hero-search-bar"
import type { MockCampaign } from "@/lib/mock-home-data"

interface HomeHeroSectionProps {
  featuredCampaign: MockCampaign
  query: string
  location: string
  isClaimed: boolean
  onQueryChange: (value: string) => void
  onLocationChange: (value: string) => void
  onSearchSubmit: () => void
  onClaimFeatured: (campaign: MockCampaign) => void
}

function formatCountdown(seconds: number): string {
  const hrs = Math.floor(seconds / 3600)
  const mins = Math.floor((seconds % 3600) / 60)
  const secs = seconds % 60
  return [hrs, mins, secs].map((n) => String(n).padStart(2, "0")).join(":")
}

export function HomeHeroSection({
  featuredCampaign,
  query,
  location,
  isClaimed,
  onQueryChange,
  onLocationChange,
  onSearchSubmit,
  onClaimFeatured,
}: HomeHeroSectionProps) {
  const [secondsLeft, setSecondsLeft] = React.useState(12 * 60 + 48)

  React.useEffect(() => {
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [])

  const stockPercent =
    featuredCampaign.allocation > 0
      ? (featuredCampaign.remaining / featuredCampaign.allocation) * 100
      : 0

  return (
    <section id="discover">
      {/* Desktop Promotional Hero Banner (A1) */}
      <div className="bg-hero-gradient relative hidden overflow-hidden text-white md:block">
        {/* Subtle ambient geometric circles matching A1 mockup */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-24 size-80 rounded-full bg-white/5"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 left-1/3 size-72 rounded-full bg-white/5"
        />

        <div className="relative mx-auto grid max-w-7xl items-center gap-8 px-6 py-10 lg:grid-cols-12 lg:py-12">
          {/* Left Column */}
          <div className="space-y-6 lg:col-span-7">
            <Badge className="bg-white/15 px-3 py-1 text-[11px] font-bold tracking-wider text-brand-yellow uppercase">
              <Zap className="size-3 fill-current" />3 FLASH DROPS LIVE TODAY
            </Badge>

            <div className="space-y-3">
              <h1 className="text-4xl leading-tight font-extrabold tracking-tight lg:text-5xl">
                Hunt the deal.
                <span className="block text-brand-yellow">
                  Claim it before it&apos;s gone.
                </span>
              </h1>
              <p className="max-w-lg text-sm leading-relaxed text-white/80 lg:text-base">
                Limited-quantity vouchers from the merchants you love. Claim in
                seconds, show your QR, enjoy the savings in store.
              </p>
            </div>

            <div className="max-w-xl">
              <HeroSearchBar
                query={query}
                location={location}
                onQueryChange={onQueryChange}
                onLocationChange={onLocationChange}
                onSubmit={onSearchSubmit}
              />
            </div>

            <div className="tabular-metrics flex flex-wrap items-center gap-6 pt-1 text-sm">
              <div>
                <span className="font-extrabold text-white">1,240</span>{" "}
                <span className="text-white/75">claimed today</span>
              </div>
              <div>
                <span className="font-extrabold text-white">86</span>{" "}
                <span className="text-white/75">merchants</span>
              </div>
              <div>
                <span className="font-extrabold text-white">4.8</span>{" "}
                <span className="text-white/75">avg. rating</span>
              </div>
            </div>
          </div>

          {/* Right Column: Tilted Featured Live Campaign Card (A1) */}
          <div className="lg:col-span-5">
            <Card className="mx-auto max-w-md overflow-hidden rounded-2xl border-white/15 bg-card p-3.5 shadow-elevated transition-transform duration-300 lg:rotate-1 lg:hover:rotate-0">
              <div className="relative overflow-hidden rounded-xl">
                <DealArtwork
                  type={featuredCampaign.artwork}
                  className="h-44 w-full"
                />
                <Badge
                  variant="discount"
                  className="absolute top-3 left-3 rounded-lg px-2.5 py-1 text-xs uppercase shadow-xs"
                >
                  {featuredCampaign.discountBadge}
                </Badge>
                <Badge variant="live" className="absolute top-3 right-3">
                  <span className="size-1.5 rounded-full bg-success" />
                  LIVE
                </Badge>
              </div>

              <div className="space-y-3.5 px-1.5 pt-4 pb-1">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5">
                      <MerchantAvatar
                        initials={featuredCampaign.merchantInitials}
                        tone={featuredCampaign.merchantTone}
                        size="xs"
                        shape="square"
                      />
                      <span className="text-xs font-semibold text-muted-foreground">
                        {featuredCampaign.merchantName}
                      </span>
                    </div>
                    <h2 className="text-lg font-extrabold text-foreground">
                      {featuredCampaign.title}
                    </h2>
                  </div>

                  <div className="text-right">
                    <p className="text-[11px] font-medium text-muted-foreground">
                      Ends in
                    </p>
                    <p className="tabular-metrics text-lg font-extrabold text-brand-orange">
                      {formatCountdown(secondsLeft)}
                    </p>
                  </div>
                </div>

                <Progress value={stockPercent} max={100} className="h-1.5" />

                <div className="flex items-center justify-between gap-4 pt-0.5">
                  <span className="tabular-metrics text-xs">
                    <strong className="font-bold text-foreground">
                      {featuredCampaign.remaining}
                    </strong>{" "}
                    <span className="text-muted-foreground">
                      of {featuredCampaign.allocation} left
                    </span>
                  </span>

                  <Button
                    type="button"
                    variant={isClaimed ? "success" : "cta"}
                    size="sm"
                    onClick={() => onClaimFeatured(featuredCampaign)}
                    disabled={isClaimed}
                    className="shrink-0 rounded-xl px-4 shadow-xs"
                  >
                    {isClaimed ? (
                      <>
                        <Check className="size-3.5" />
                        Claimed
                      </>
                    ) : (
                      "Claim voucher"
                    )}
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>

      {/* Mobile Compact Featured Campaign Banner (B1) */}
      <div className="px-4 pt-3 md:hidden">
        <div className="bg-hero-gradient relative flex items-center justify-between gap-3 overflow-hidden rounded-2xl p-4 text-white shadow-card">
          <div className="z-10 flex flex-col items-start gap-2">
            <Badge className="bg-white/15 px-2.5 py-0.5 text-[10px] font-bold text-brand-yellow">
              <Zap className="size-3 fill-current" />
              LIVE · 12:00–12:15
            </Badge>
            <h1 className="text-xl leading-tight font-extrabold tracking-tight">
              Lunch Rush
              <span className="block text-brand-yellow">Pizza 50%</span>
            </h1>
            <Button
              type="button"
              variant={isClaimed ? "success" : "cta"}
              size="xs"
              onClick={() => onClaimFeatured(featuredCampaign)}
              disabled={isClaimed}
              className="tabular-metrics rounded-full px-3.5 font-bold"
            >
              {isClaimed
                ? "Claimed ✓"
                : `Claim now · ${featuredCampaign.remaining} left`}
            </Button>
          </div>

          <DealArtwork
            type={featuredCampaign.artwork}
            compact
            className="size-24 shrink-0 rounded-full ring-4 ring-white/15"
          />
        </div>
      </div>
    </section>
  )
}
