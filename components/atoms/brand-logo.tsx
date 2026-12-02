import Link from "next/link"
import { Zap } from "lucide-react"

import { cn } from "@/lib/utils"

interface BrandLogoProps {
  className?: string
  inverted?: boolean
}

export function BrandLogo({ className, inverted = false }: BrandLogoProps) {
  return (
    <Link
      href="/"
      className={cn(
        "inline-flex items-center gap-2.5 focus-visible:rounded-lg focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
        className
      )}
    >
      <span className="flex size-8 items-center justify-center rounded-xl bg-brand-purple shadow-xs">
        <span className="flex size-5 items-center justify-center rounded-md bg-brand-yellow text-brand-night">
          <Zap className="size-3.5 fill-current" />
        </span>
      </span>
      <span
        className={cn(
          "text-base font-extrabold tracking-tight",
          inverted ? "text-white" : "text-brand-purple dark:text-foreground"
        )}
      >
        Flash<span className="text-brand-orange">Voucher</span>Hunter
      </span>
    </Link>
  )
}
