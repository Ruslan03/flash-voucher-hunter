"use client"

import { cn } from "@/lib/utils"
import type { MyVoucherTab, VoucherTabCounts } from "../types"

interface VoucherStatusTabsProps {
  activeTab: MyVoucherTab
  counts: VoucherTabCounts
  onSelect: (tab: MyVoucherTab) => void
}

const TABS: { id: MyVoucherTab; label: string }[] = [
  { id: "active", label: "Active" },
  { id: "redeemed", label: "Redeemed" },
  { id: "expired", label: "Expired" },
]

export function VoucherStatusTabs({
  activeTab,
  counts,
  onSelect,
}: VoucherStatusTabsProps) {
  return (
    <div
      role="tablist"
      aria-label="Filter vouchers by status"
      className="grid w-full grid-cols-3 rounded-full border border-border bg-card p-1 shadow-xs md:inline-flex md:w-auto md:gap-2.5 md:border-none md:bg-transparent md:p-0 md:shadow-none"
    >
      {TABS.map((tab) => {
        const isActive = activeTab === tab.id
        const count = counts[tab.id]
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelect(tab.id)}
            className={cn(
              "tabular-metrics inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-all focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none md:px-4.5 md:text-sm",
              isActive
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground md:border md:border-border md:bg-card md:hover:bg-secondary/60"
            )}
          >
            <span>{tab.label}</span>
            <span
              className={cn(
                "font-bold",
                isActive ? "text-primary-foreground/95" : "text-muted-foreground"
              )}
            >
              {count}
            </span>
          </button>
        )
      })}
    </div>
  )
}
