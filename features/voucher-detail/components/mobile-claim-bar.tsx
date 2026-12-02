import type { ClaimButtonProps } from "./claim-action-card"
import { ClaimButton } from "./claim-action-card"

export function MobileClaimBar({
  discount,
  claim,
}: {
  discount: string
  claim: ClaimButtonProps
}) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-4 border-t bg-card px-5 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-elevated md:hidden">
      <div className="shrink-0">
        <p className="text-xs text-muted-foreground">Discount</p>
        <p className="tabular-metrics text-xl font-extrabold text-primary">
          {discount}
        </p>
      </div>
      <div className="min-w-0 flex-1">
        <ClaimButton {...claim} />
      </div>
    </div>
  )
}
