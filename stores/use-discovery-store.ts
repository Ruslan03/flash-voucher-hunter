"use client"

import { create } from "zustand"
import { devtools } from "zustand/middleware"

export type DiscoverySort =
  | "ending_soon"
  | "highest_discount"
  | "most_available"
  | "starting_soon"

interface DiscoveryState {
  query: string
  category: string
  selectedMerchants: string[]
  location: string
  radiusKm: number | null
  onlyLive: boolean
  sortBy: DiscoverySort
  setQuery: (query: string) => void
  setCategory: (category: string) => void
  toggleMerchant: (merchantId: string) => void
  setLocation: (location: string) => void
  setRadiusKm: (radiusKm: number | null) => void
  setOnlyLive: (onlyLive: boolean) => void
  setSortBy: (sortBy: DiscoverySort) => void
  resetFilters: () => void
}

const initialFilters = {
  query: "",
  category: "All",
  selectedMerchants: [] as string[],
  location: "Jakarta Selatan",
  radiusKm: 5 as number | null,
  onlyLive: true,
  sortBy: "ending_soon" as DiscoverySort,
}

export const useDiscoveryStore = create<DiscoveryState>()(
  devtools(
    (set) => ({
      ...initialFilters,
      setQuery: (query) => set({ query }, false, "discovery/setQuery"),
      setCategory: (category) =>
        set({ category }, false, "discovery/setCategory"),
      toggleMerchant: (merchantId) =>
        set(
          (state) => ({
            selectedMerchants: state.selectedMerchants.includes(merchantId)
              ? state.selectedMerchants.filter((id) => id !== merchantId)
              : [...state.selectedMerchants, merchantId],
          }),
          false,
          "discovery/toggleMerchant"
        ),
      setLocation: (location) =>
        set({ location }, false, "discovery/setLocation"),
      setRadiusKm: (radiusKm) =>
        set({ radiusKm }, false, "discovery/setRadiusKm"),
      setOnlyLive: (onlyLive) =>
        set({ onlyLive }, false, "discovery/setOnlyLive"),
      setSortBy: (sortBy) => set({ sortBy }, false, "discovery/setSortBy"),
      resetFilters: () =>
        set({ ...initialFilters }, false, "discovery/resetFilters"),
    }),
    { name: "DiscoveryStore", enabled: process.env.NODE_ENV === "development" }
  )
)
