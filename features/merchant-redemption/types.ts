import type {
  MerchantActivityAction,
  MerchantActivityResultCode,
} from "@/lib/server/v1/types"

export type HistoryActionFilter = "ALL" | MerchantActivityAction

export type HistoryResultFilter = "ALL" | MerchantActivityResultCode

export interface RedemptionHistoryItem {
  id: string
  timeLabel: string
  occurredAt: string
  action: MerchantActivityAction
  actionLabel: string
  resourceId: string | null
  actorId: string
  outletId: string | null
  resultCode: MerchantActivityResultCode
  resultBadgeLabel: string
  resultBadgeVariant: "redeemed" | "active" | "rejected"
  requestId: string
}
