"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Compass, Home, Star, Ticket, User } from "lucide-react"

import { cn } from "@/lib/utils"

const MOBILE_NAV = [
  { label: "Home", href: "/", Icon: Home, match: (p: string) => p === "/" },
  {
    label: "Discover",
    href: "/#flash-deals",
    Icon: Compass,
    match: () => false,
  },
  {
    label: "Vouchers",
    href: "/my-vouchers",
    Icon: Ticket,
    match: (p: string) => p.startsWith("/my-vouchers"),
  },
  { label: "Missions", href: "/#alerts", Icon: Star, match: () => false },
  {
    label: "Profile",
    href: "/#popular-merchants",
    Icon: User,
    match: () => false,
  },
] as const

export function MobileBottomNav() {
  const pathname = usePathname()

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed right-0 bottom-0 left-0 z-30 border-t border-border bg-card px-2 pt-2 pb-3 md:hidden"
    >
      <ul className="grid grid-cols-5 items-center">
        {MOBILE_NAV.map(({ label, href, Icon, match }) => {
          const active = match(pathname)
          return (
            <li key={label}>
              <Link
                href={href}
                className={cn(
                  "relative flex flex-col items-center gap-1 py-1 text-[11px] font-semibold transition-colors",
                  active ? "text-primary" : "text-muted-foreground"
                )}
              >
                <Icon className="size-5" strokeWidth={active ? 2.25 : 1.75} />
                <span>{label}</span>
                {active && (
                  <span className="h-0.5 w-6 rounded-full bg-brand-yellow" />
                )}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
