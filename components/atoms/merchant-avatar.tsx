import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const merchantAvatarVariants = cva(
  "inline-flex shrink-0 items-center justify-center font-extrabold tracking-tight select-none",
  {
    variants: {
      tone: {
        destructive: "bg-destructive text-destructive-foreground",
        orange: "bg-brand-orange text-white",
        night: "bg-brand-night text-white",
        success: "bg-success text-success-foreground",
        purple: "bg-brand-purple text-white",
        yellow: "bg-brand-yellow text-brand-night",
      },
      size: {
        xs: "size-5 text-[9px]",
        sm: "size-6 text-[10px]",
        md: "size-11 text-sm",
        lg: "size-13 text-base",
      },
      shape: {
        circle: "rounded-full",
        square: "rounded-md",
      },
    },
    defaultVariants: {
      tone: "purple",
      size: "md",
      shape: "circle",
    },
  }
)

interface MerchantAvatarProps
  extends VariantProps<typeof merchantAvatarVariants> {
  initials: string
  className?: string
}

export function MerchantAvatar({
  initials,
  tone,
  size,
  shape,
  className,
}: MerchantAvatarProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(merchantAvatarVariants({ tone, size, shape }), className)}
    >
      {initials}
    </span>
  )
}
