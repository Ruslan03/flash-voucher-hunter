"use client"

import * as React from "react"
import { ChevronDown, MapPin, Search } from "lucide-react"

import { Button } from "@/components/atoms/button"
import { JAKARTA_LOCATIONS } from "@/lib/mock-home-data"

interface HeroSearchBarProps {
  query: string
  location: string
  onQueryChange: (value: string) => void
  onLocationChange: (value: string) => void
  onSubmit: () => void
}

export function HeroSearchBar({
  query,
  location,
  onQueryChange,
  onLocationChange,
  onSubmit,
}: HeroSearchBarProps) {
  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onSubmit()
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-2 rounded-2xl bg-card p-2 text-card-foreground shadow-elevated sm:flex-row sm:items-center"
    >
      <div className="relative flex flex-1 items-center">
        <Search className="pointer-events-none absolute left-3 size-4 text-muted-foreground" />
        <input
          type="search"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Search pizza, coffee..."
          aria-label="Search vouchers or merchants"
          className="h-10 w-full bg-transparent pr-3 pl-9 text-sm text-foreground outline-none placeholder:text-muted-foreground"
        />
      </div>

      <div className="hidden h-6 w-px bg-border sm:block" />

      <div className="relative flex items-center sm:w-44">
        <MapPin className="pointer-events-none absolute left-3 size-4 text-primary" />
        <select
          value={location}
          onChange={(e) => onLocationChange(e.target.value)}
          aria-label="Select location"
          className="h-10 w-full appearance-none bg-transparent pr-8 pl-9 text-sm font-medium text-foreground outline-none"
        >
          {JAKARTA_LOCATIONS.map((loc) => (
            <option key={loc} value={loc}>
              {loc}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-2.5 size-4 text-muted-foreground" />
      </div>

      <Button type="submit" variant="cta" className="w-full sm:w-auto sm:px-5">
        Find vouchers
      </Button>
    </form>
  )
}
