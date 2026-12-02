import { Badge } from "@/components/atoms/badge"
import type { CampaignState } from "../types"

export function CampaignStatus({ status }: { status: CampaignState }) {
  const label = {
    live: "Campaign live",
    upcoming: "Upcoming",
    ended: "Campaign ended",
    "sold-out": "Sold out",
  }[status]
  return (
    <Badge
      variant={
        status === "live"
          ? "active"
          : status === "upcoming"
            ? "soft"
            : "expired"
      }
    >
      <span className="size-1.5 rounded-full bg-current" />
      {label}
    </Badge>
  )
}
