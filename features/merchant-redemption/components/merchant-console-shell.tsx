"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  BarChart3,
  History,
  ScanLine,
  Settings,
  ShieldAlert,
  Store,
  Tag,
} from "lucide-react"

import { BrandLogo } from "@/components/atoms/brand-logo"
import { Button } from "@/components/atoms/button"
import { cn } from "@/lib/utils"
import { useAuthStore } from "@/stores"

interface MerchantConsoleShellProps {
  children: React.ReactNode
}

const SIDEBAR_ITEMS = [
  {
    label: "Redeem voucher",
    href: "/merchant/redeem",
    Icon: ScanLine,
    enabled: true,
    match: (p: string) => p === "/merchant" || p.startsWith("/merchant/redeem"),
  },
  {
    label: "Redemption history",
    href: "/merchant/history",
    Icon: History,
    enabled: true,
    match: (p: string) => p.startsWith("/merchant/history"),
  },
  {
    label: "Dashboard",
    href: "/merchant/dashboard",
    Icon: BarChart3,
    enabled: false,
    match: (p: string) => p.startsWith("/merchant/dashboard"),
  },
  {
    label: "Campaigns",
    href: "/merchant/campaigns",
    Icon: Tag,
    enabled: false,
    match: () => false,
  },
  {
    label: "Outlets",
    href: "/merchant/outlets",
    Icon: Store,
    enabled: false,
    match: () => false,
  },
  {
    label: "Settings",
    href: "/merchant/settings",
    Icon: Settings,
    enabled: false,
    match: () => false,
  },
] as const

export function MerchantConsoleShell({ children }: MerchantConsoleShellProps) {
  const pathname = usePathname()
  const user = useAuthStore((s) => s.user)
  const signInAsDemo = useAuthStore((s) => s.signInAsDemo)
  const syncSessionCookie = useAuthStore((s) => s.syncSessionCookie)

  React.useEffect(() => {
    syncSessionCookie()
  }, [syncSessionCookie, user?.id])

  const isMerchantStaff =
    user?.role === "merchant_cashier" || user?.role === "merchant_manager"

  if (!isMerchantStaff) {
    return (
      <div className="flex min-h-svh flex-col items-center justify-center bg-background px-4 py-12 text-foreground">
        <div className="w-full max-w-md rounded-3xl border border-border bg-card p-8 text-center shadow-elevated">
          <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-status-rejected-bg text-status-rejected">
            <ShieldAlert className="size-7" />
          </div>
          <p className="mt-4 text-xs font-bold tracking-widest text-status-rejected uppercase">
            403 Unauthorized
          </p>
          <h1 className="mt-1 text-xl font-extrabold text-foreground">
            Merchant Staff Access Required
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            You are currently signed in as{" "}
            <span className="font-semibold text-foreground">
              {user ? `${user.name} (${user.role})` : "Guest"}
            </span>
            . Switch to a merchant staff session to access the Redemption
            Console.
          </p>

          <div className="mt-6 flex flex-col gap-2.5">
            <Button
              type="button"
              variant="default"
              size="lg"
              onClick={() => signInAsDemo("cashier")}
              className="w-full"
            >
              Switch to Cashier Demo (Dewi W.)
            </Button>
            <Button
              type="button"
              variant="outline"
              size="default"
              onClick={() => signInAsDemo("manager")}
              className="w-full"
            >
              Switch to Manager Demo (Andi G.)
            </Button>
            <Link
              href="/"
              className="mt-2 text-xs font-semibold text-muted-foreground hover:text-primary"
            >
              ← Return to Customer Home
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-svh bg-background text-foreground">
      {/* Desktop Night Purple Sidebar (A5) */}
      <aside className="sticky top-0 hidden h-svh w-64 shrink-0 flex-col justify-between bg-sidebar px-4 py-5 text-sidebar-foreground md:flex">
        <div className="space-y-5">
          <Link href="/merchant/redeem" className="block px-1">
            <BrandLogo inverted />
          </Link>

          {/* Merchant Outlet Context Card */}
          <div className="rounded-2xl bg-white/8 px-3.5 py-3">
            <p className="text-[10px] font-bold tracking-widest text-white/60 uppercase">
              Merchant Console
            </p>
            <p className="mt-1 text-sm font-bold text-white">
              {user.merchantName ?? "Pizza Palazzo"}
            </p>
            <p className="text-xs text-white/70">
              {user.outletName ?? "Pizza Palazzo Kemang"}
            </p>
          </div>

          {/* Navigation Rail */}
          <nav aria-label="Merchant navigation" className="space-y-1">
            {SIDEBAR_ITEMS.map(({ label, href, Icon, enabled, match }) => {
              const active = match(pathname)
              if (!enabled) {
                return (
                  <span
                    key={label}
                    aria-disabled="true"
                    className="flex cursor-not-allowed items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-white/45"
                  >
                    <Icon className="size-4.5" />
                    <span>{label}</span>
                  </span>
                )
              }
              return (
                <Link
                  key={label}
                  href={href}
                  className={cn(
                    "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors",
                    active
                      ? "bg-sidebar-accent text-brand-yellow shadow-xs"
                      : "text-white/80 hover:bg-white/8 hover:text-white"
                  )}
                >
                  <Icon className="size-4.5" />
                  <span>{label}</span>
                </Link>
              )
            })}
          </nav>
        </div>

        {/* Bottom Cashier Profile + Quick Persona Switcher */}
        <div className="space-y-3 border-t border-white/10 pt-4">
          <div className="flex items-center gap-3 px-1">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-yellow text-xs font-extrabold text-brand-night">
              {user.initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-white">
                {user.name}
              </p>
              <p className="truncate text-xs text-white/65">
                {user.role === "merchant_manager" ? "Manager" : "Cashier"}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 px-1 text-[11px]">
            <button
              type="button"
              onClick={() =>
                signInAsDemo(
                  user.role === "merchant_cashier" ? "manager" : "cashier"
                )
              }
              className="font-semibold text-white/70 transition-colors hover:text-brand-yellow"
            >
              Switch to{" "}
              {user.role === "merchant_cashier" ? "Manager" : "Cashier"}
            </button>
            <Link
              href="/"
              onClick={() => signInAsDemo("customer")}
              className="font-semibold text-white/60 transition-colors hover:text-white"
            >
              Customer view
            </Link>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  )
}
