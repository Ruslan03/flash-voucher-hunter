import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full border border-transparent px-3 py-1 text-xs font-semibold tracking-wide whitespace-nowrap transition-colors [&>svg]:pointer-events-none [&>svg]:size-3",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground",
        soft: "bg-secondary text-secondary-foreground",
        discount: "bg-cta text-cta-foreground font-bold",
        highlight: "bg-warning-subtle text-brand-orange font-bold",
        live: "bg-brand-night/90 text-white",
        upcoming: "bg-primary text-white",
        active: "bg-status-active-bg text-status-active",
        redeemed: "bg-status-redeemed-bg text-status-redeemed",
        expired: "bg-status-expired-bg text-status-expired",
        rejected: "bg-status-rejected-bg text-status-rejected",
        outline: "border-border bg-card text-foreground",
      },
    },
    defaultVariants: {
      variant: "soft",
    },
  }
)

function Badge({
  className,
  variant,
  ...props
}: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return (
    <span
      data-slot="badge"
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  )
}

export { Badge, badgeVariants }
