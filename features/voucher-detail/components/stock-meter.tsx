import { Progress } from "@/components/atoms/progress"

export function StockMeter({
  remaining,
  allocation,
  activityLabel,
}: {
  remaining: number
  allocation: number
  activityLabel?: string
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between gap-2 text-sm">
        <p>
          <strong className="tabular-metrics text-2xl text-brand-orange">
            {remaining}
          </strong>{" "}
          vouchers left
        </p>
        <span className="tabular-metrics text-muted-foreground">
          of {allocation}
        </span>
      </div>
      <Progress
        value={remaining}
        max={allocation}
        aria-label="Vouchers remaining"
        className="h-2.5 bg-secondary"
      />
      {activityLabel && (
        <p className="hidden text-xs text-muted-foreground md:block">
          {activityLabel}
        </p>
      )}
    </div>
  )
}
