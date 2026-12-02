"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  Bell,
  ChevronDown,
  MapPin,
  Search,
  SlidersHorizontal,
} from "lucide-react"

import { BrandLogo } from "@/components/atoms/brand-logo"
import { Input } from "@/components/atoms/input"
import { JAKARTA_LOCATIONS } from "@/lib/mock-home-data"
import { cn } from "@/lib/utils"

const NAV_ITEMS = [
  { label: "Discover", href: "/", match: (p: string) => p === "/" },
  { label: "Flash Deals", href: "/#flash-deals", match: () => false },
  { label: "Merchants", href: "/#popular-merchants", match: () => false },
  {
    label: "My Vouchers",
    href: "/my-vouchers",
    match: (p: string) => p.startsWith("/my-vouchers"),
  },
] as const

interface SiteHeaderProps {
  query: string
  location: string
  userInitials: string
  onQueryChange: (value: string) => void
  onLocationChange: (value: string) => void
  onOpenFilters?: () => void
}

export function SiteHeader({
  query,
  location,
  userInitials,
  onQueryChange,
  onLocationChange,
  onOpenFilters,
}: SiteHeaderProps) {
  const pathname = usePathname()

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-card">
      {/* Desktop Top Navigation Bar (A1) */}
      <div className="mx-auto hidden h-16 max-w-7xl items-center justify-between gap-6 px-6 md:flex">
        <div className="flex items-center gap-8">
          <Link href="/" aria-label="FlashVoucherHunter Home">
            <BrandLogo />
          </Link>
          <nav aria-label="Main navigation" className="flex items-center gap-6">
            {NAV_ITEMS.map((item) => {
              const isActive = item.match(pathname)
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={cn(
                    "relative py-5 text-sm font-semibold transition-colors",
                    isActive
                      ? "text-primary"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute right-0 bottom-0 left-0 h-0.5 rounded-full bg-brand-yellow" />
                  )}
                </Link>
              )
            })}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative w-56 lg:w-64">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="Search vouchers or merchants"
              aria-label="Search vouchers or merchants"
              className="h-9 rounded-xl border-transparent bg-muted/80 pl-9 text-xs"
            />
          </div>

          <div className="relative flex items-center rounded-xl bg-secondary/80 px-3 py-1.5 text-xs font-semibold text-foreground">
            <MapPin className="mr-1.5 size-3.5 text-primary" />
            <select
              value={location}
              onChange={(e) => onLocationChange(e.target.value)}
              aria-label="City location"
              className="appearance-none bg-transparent pr-4 font-semibold outline-none"
            >
              {JAKARTA_LOCATIONS.map((loc) => (
                <option key={loc} value={loc}>
                  {loc === "Jakarta Selatan" ? "Jakarta" : loc}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 size-3.5 text-muted-foreground" />
          </div>

          <button
            type="button"
            aria-label="Notifications"
            className="relative flex size-9 items-center justify-center rounded-full text-foreground transition-colors hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            <Bell className="size-4.5" />
            <span className="absolute top-2 right-2 size-2 rounded-full bg-brand-orange ring-2 ring-card" />
          </button>

          <button
            type="button"
            aria-label="Account profile"
            className="flex size-9 items-center justify-center rounded-full bg-brand-yellow text-xs font-extrabold text-brand-night shadow-xs transition-transform hover:scale-105 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            {userInitials}
          </button>
        </div>
      </div>

      {/* Mobile Compact Header (B1) */}
      <div className="flex flex-col gap-3 px-4 py-3 md:hidden">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-muted-foreground">
              Deliver savings to
            </p>
            <div className="relative inline-flex items-center">
              <MapPin className="mr-1 size-3.5 text-primary" />
              <select
                value={location}
                onChange={(e) => onLocationChange(e.target.value)}
                aria-label="Select location"
                className="appearance-none bg-transparent pr-5 text-sm font-bold text-foreground outline-none"
              >
                {JAKARTA_LOCATIONS.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-0 size-3.5 text-muted-foreground" />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Notifications"
              className="relative flex size-9 items-center justify-center rounded-full text-foreground hover:bg-secondary"
            >
              <Bell className="size-4.5" />
              <span className="absolute top-2 right-2 size-2 rounded-full bg-brand-orange ring-2 ring-card" />
            </button>
            <button
              type="button"
              aria-label="Account profile"
              className="flex size-9 items-center justify-center rounded-full bg-brand-yellow text-xs font-extrabold text-brand-night"
            >
              {userInitials}
            </button>
          </div>
        </div>

        <div className="relative flex items-center">
          <Search className="pointer-events-none absolute left-3.5 size-4 text-muted-foreground" />
          <Input
            type="search"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Search vouchers or merchants"
            aria-label="Search vouchers or merchants"
            className="h-10 rounded-full bg-muted/60 pr-10 pl-10 text-sm"
          />
          <button
            type="button"
            onClick={onOpenFilters}
            aria-label="Filter promotions"
            className="absolute right-2.5 flex size-7 items-center justify-center rounded-full text-primary hover:bg-secondary"
          >
            <SlidersHorizontal className="size-4" />
          </button>
        </div>
      </div>
    </header>
  )
}
