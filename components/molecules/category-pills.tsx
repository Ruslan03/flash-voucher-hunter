"use client"

import { SlidersHorizontal } from "lucide-react"

import { Button } from "@/components/atoms/button"
import { cn } from "@/lib/utils"

interface CategoryPillsProps {
  categories: readonly string[]
  activeCategory: string
  onSelect: (category: string) => void
  onOpenFilters?: () => void
}

export function CategoryPills({
  categories,
  activeCategory,
  onSelect,
  onOpenFilters,
}: CategoryPillsProps) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div
        role="tablist"
        aria-label="Promotion categories"
        className="flex flex-1 items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {categories.map((category) => {
          const isActive = category === activeCategory
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onSelect(category)}
              className={cn(
                "shrink-0 rounded-full border px-4 py-1.5 text-sm font-semibold transition-all focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                isActive
                  ? "border-primary bg-primary text-primary-foreground shadow-xs"
                  : "border-border bg-card text-foreground hover:bg-secondary hover:text-secondary-foreground"
              )}
            >
              {category}
            </button>
          )
        })}
      </div>

      {onOpenFilters && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onOpenFilters}
          className="hidden shrink-0 text-primary hover:bg-secondary md:inline-flex"
        >
          <SlidersHorizontal className="size-4" />
          Filters
        </Button>
      )}
    </div>
  )
}
