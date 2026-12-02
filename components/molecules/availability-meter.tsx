import { Clock } from "lucide-react"

import { Progress } from "@/components/atoms/progress"
import { cn } from "@/lib/utils"

interface AvailabilityMeterProps {
  remaining: number
  allocation: number
  timeLabel?: string
  compact?: boolean
  className?: string
}

export function AvailabilityMeter({
  remaining,
  allocation,
  timeLabel,
  compact = false,
  className,
}: AvailabilityMeterProps) {
  const percent = allocation > 0 ? (remaining / allocation) * 100 : 0

  return (
    <div className={cn("space-y-2", className)}>
      <Progress value={percent} max={100} className="h-1.5" />
      <div className="tabular-metrics flex items-center justify-between gap-2 text-xs">
        <span className="truncate">
          <strong className="font-bold text-foreground">{remaining}</strong>{" "}
          <span className="text-muted-foreground">
            {compact ? "left" : `of ${allocation} left`}
          </span>
        </span>
        {timeLabel && (
          <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-brand-orange">
            <Clock className="size-3" />
            {timeLabel}
          </span>
        )}
      </div>
    </div>
  )
}
