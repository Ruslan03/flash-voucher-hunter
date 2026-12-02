"use client"

import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { Badge } from "@/components/atoms/badge"
import { Button } from "@/components/atoms/button"
import type { RedemptionHistoryItem } from "../types"

interface RedemptionHistoryTableProps {
  items: RedemptionHistoryItem[]
  isLoading?: boolean
  title?: string
  showViewAll?: boolean
  maxRows?: number
  hasMore?: boolean
  onLoadMore?: () => void
}

export function RedemptionHistoryTable({
  items,
  isLoading = false,
  title = "Redemption history · Today",
  showViewAll = false,
  maxRows,
  hasMore = false,
  onLoadMore,
}: RedemptionHistoryTableProps) {
  const rows = maxRows ? items.slice(0, maxRows) : items

  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
      <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-4">
        <h2 className="text-sm font-extrabold text-foreground md:text-base">
          {title}
        </h2>
        {showViewAll && (
          <Link
            href="/merchant/history"
            className="inline-flex items-center gap-1 text-xs font-bold text-primary transition-colors hover:text-brand-night"
          >
            <span>View all</span>
            <ArrowRight className="size-3.5" />
          </Link>
        )}
      </div>

      {isLoading && rows.length === 0 ? (
        <div className="space-y-3 p-5">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="h-10 animate-pulse rounded-xl bg-muted/70"
            />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <div className="px-5 py-10 text-center">
          <p className="text-sm font-semibold text-foreground">
            No redemption activity yet
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Validated and redeemed vouchers will appear here in real time.
          </p>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse text-left text-xs md:text-sm">
              <thead>
                <tr className="border-b border-border text-[11px] font-bold tracking-wider text-muted-foreground uppercase">
                  <th className="px-5 py-3">Time</th>
                  <th className="px-5 py-3">Action</th>
                  <th className="px-5 py-3">Voucher</th>
                  <th className="px-5 py-3">Outlet / Staff</th>
                  <th className="px-5 py-3 text-right">Result</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {rows.map((item) => (
                  <tr
                    key={item.id}
                    className="transition-colors hover:bg-muted/35"
                  >
                    <td className="tabular-metrics px-5 py-3.5 font-medium text-muted-foreground">
                      {item.timeLabel}
                    </td>
                    <td className="px-5 py-3.5 font-medium text-foreground">
                      {item.actionLabel}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs font-semibold text-foreground">
                      {item.resourceId ?? "—"}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-muted-foreground">
                      {item.outletId ?? "All outlets"} · {item.actorId}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Badge
                        variant={item.resultBadgeVariant}
                        className="text-[11px] uppercase"
                      >
                        {item.resultBadgeLabel}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {hasMore && onLoadMore && (
            <div className="border-t border-border px-5 py-3 text-center">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isLoading}
                onClick={onLoadMore}
              >
                {isLoading ? "Loading..." : "Load more"}
              </Button>
            </div>
          )}
        </>
      )}
    </section>
  )
}
