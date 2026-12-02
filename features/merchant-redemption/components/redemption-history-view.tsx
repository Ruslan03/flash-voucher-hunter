"use client"

import * as React from "react"
import Link from "next/link"
import { AlertCircle, ChevronLeft, Search } from "lucide-react"

import { Input } from "@/components/atoms/input"
import { cn } from "@/lib/utils"
import { useAuthStore } from "@/stores"
import { useMerchantRedemptionStore } from "../store/use-merchant-redemption-store"
import type { HistoryActionFilter, HistoryResultFilter } from "../types"
import { RedemptionHistoryTable } from "./redemption-history-table"

const ACTION_FILTERS: { id: HistoryActionFilter; label: string }[] = [
  { id: "ALL", label: "All actions" },
  { id: "VOUCHER_REDEMPTION", label: "Redemptions" },
  { id: "VOUCHER_VALIDATION", label: "Validations" },
]

const RESULT_FILTERS: { id: HistoryResultFilter; label: string }[] = [
  { id: "ALL", label: "All results" },
  { id: "REDEEMED", label: "Redeemed" },
  { id: "VALID", label: "Valid" },
  { id: "ALREADY_REDEEMED", label: "Already used" },
  { id: "BELOW_MINIMUM", label: "Below min." },
  { id: "VOUCHER_EXPIRED", label: "Expired" },
  { id: "NOT_HONOURED", label: "Not honoured" },
  { id: "INVALID_CODE", label: "Invalid code" },
]

export function RedemptionHistoryView() {
  const user = useAuthStore((s) => s.user)
  const outletId = user?.outletId ?? "O-0101"

  const historyItems = useMerchantRedemptionStore((s) => s.historyItems)
  const historyNextCursor = useMerchantRedemptionStore(
    (s) => s.historyNextCursor
  )
  const historyActionFilter = useMerchantRedemptionStore(
    (s) => s.historyActionFilter
  )
  const historyResultFilter = useMerchantRedemptionStore(
    (s) => s.historyResultFilter
  )
  const historySearch = useMerchantRedemptionStore((s) => s.historySearch)
  const isLoadingHistory = useMerchantRedemptionStore((s) => s.isLoadingHistory)
  const historyError = useMerchantRedemptionStore((s) => s.historyError)
  const setHistoryActionFilter = useMerchantRedemptionStore(
    (s) => s.setHistoryActionFilter
  )
  const setHistoryResultFilter = useMerchantRedemptionStore(
    (s) => s.setHistoryResultFilter
  )
  const setHistorySearch = useMerchantRedemptionStore((s) => s.setHistorySearch)
  const fetchHistory = useMerchantRedemptionStore((s) => s.fetchHistory)
  const loadMoreHistory = useMerchantRedemptionStore((s) => s.loadMoreHistory)

  React.useEffect(() => {
    void fetchHistory({ outletId })
  }, [fetchHistory, outletId])

  const filteredItems = React.useMemo(() => {
    const q = historySearch.trim().toLowerCase()
    if (!q) return historyItems
    return historyItems.filter(
      (item) =>
        (item.resourceId ?? "").toLowerCase().includes(q) ||
        item.actorId.toLowerCase().includes(q) ||
        item.resultBadgeLabel.toLowerCase().includes(q) ||
        item.actionLabel.toLowerCase().includes(q)
    )
  }, [historyItems, historySearch])

  return (
    <div className="min-h-svh px-4 py-6 md:px-8 md:py-7">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/merchant/redeem"
            aria-label="Back to Redeem voucher"
            className="flex size-9 items-center justify-center rounded-xl border border-border bg-card text-foreground md:hidden"
          >
            <ChevronLeft className="size-4.5" />
          </Link>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-foreground md:text-2xl">
              Redemption history
            </h1>
            <p className="mt-0.5 text-xs text-muted-foreground md:text-sm">
              Audit all voucher validations and redemptions at{" "}
              {user?.outletName ?? "your outlet"}
            </p>
          </div>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={historySearch}
            onChange={(e) => setHistorySearch(e.target.value)}
            placeholder="Search voucher ID or staff"
            aria-label="Search merchant activities"
            className="h-10 rounded-xl pl-9 text-xs"
          />
        </div>
      </header>

      {/* Action Filter Pills (Server-side) */}
      <div className="mt-5 flex flex-wrap items-center gap-2">
        {ACTION_FILTERS.map((opt) => {
          const active = historyActionFilter === opt.id
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => setHistoryActionFilter(opt.id, outletId)}
              className={cn(
                "rounded-full px-4 py-1.5 text-xs font-semibold transition-colors",
                active
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "border border-border bg-card text-muted-foreground hover:text-foreground"
              )}
            >
              {opt.label}
            </button>
          )
        })}
      </div>

      {/* Result Code Filter Pills (Server-side) */}
      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
        {RESULT_FILTERS.map((opt) => {
          const active = historyResultFilter === opt.id
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => setHistoryResultFilter(opt.id, outletId)}
              className={cn(
                "rounded-full px-3 py-1 text-[11px] font-semibold transition-colors",
                active
                  ? "bg-secondary text-primary ring-1 ring-primary/30"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              {opt.label}
            </button>
          )
        })}
      </div>

      {historyError && (
        <div
          role="alert"
          className="mt-5 flex items-center gap-2 rounded-xl border border-destructive/30 bg-status-rejected-bg px-4 py-3 text-sm font-medium text-status-rejected"
        >
          <AlertCircle className="size-4 shrink-0" />
          <span>{historyError}</span>
        </div>
      )}

      <div className="mt-5">
        <RedemptionHistoryTable
          items={filteredItems}
          isLoading={isLoadingHistory}
          title={`All activities (${filteredItems.length})`}
          hasMore={Boolean(historyNextCursor)}
          onLoadMore={() => void loadMoreHistory(outletId)}
        />
      </div>
    </div>
  )
}
