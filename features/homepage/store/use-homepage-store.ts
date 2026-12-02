"use client"

import { create } from "zustand"
import { devtools } from "zustand/middleware"

import type { MockCampaign, MockMerchant } from "@/lib/mock-home-data"
import type { CampaignDto } from "@/lib/server/v1/types"
import { useVoucherStore } from "@/stores/use-voucher-store"
import {
  deriveHomepageMerchants,
  homepageApi,
  mapCampaignDtoToHomepageItem,
  mapHomepageCategoryToApi,
  mapHomepageSortToApi,
} from "../api/homepage-api"
import type {
  FetchHomepageCampaignsOptions,
  HomepageFeedback,
  HomepageSort,
} from "../types"

interface HomepageState {
  query: string
  category: string
  location: string
  onlyLive: boolean
  sortBy: HomepageSort
  selectedMerchantId: string | null
  selectedMerchantName: string | null
  campaigns: MockCampaign[]
  campaignDtos: CampaignDto[]
  featuredCampaign: MockCampaign | null
  merchants: MockMerchant[]
  nextCursor: string | null
  serverTime: string | null
  isLoadingCampaigns: boolean
  error: string | null
  feedback: HomepageFeedback | null
  setQuery: (query: string) => void
  setCategory: (category: string) => void
  setLocation: (location: string) => void
  setOnlyLive: (onlyLive: boolean) => void
  setSortBy: (sortBy: HomepageSort) => void
  toggleMerchantByName: (merchantName: string) => void
  clearSelectedMerchant: () => void
  resetFilters: () => void
  dismissFeedback: () => void
  fetchCampaigns: (options?: FetchHomepageCampaignsOptions) => Promise<void>
  refreshCampaign: (
    campaignId: string,
    signal?: AbortSignal
  ) => Promise<CampaignDto | null>
  claimCampaign: (campaign: MockCampaign) => Promise<void>
}

const initialFilters = {
  query: "",
  category: "All",
  location: "Jakarta Selatan",
  onlyLive: false,
  sortBy: "ending_soon" as HomepageSort,
  selectedMerchantId: null as string | null,
  selectedMerchantName: null as string | null,
}

export const useHomepageStore = create<HomepageState>()(
  devtools(
    (set, get) => ({
      ...initialFilters,
      campaigns: [],
      campaignDtos: [],
      featuredCampaign: null,
      merchants: [],
      nextCursor: null,
      serverTime: null,
      isLoadingCampaigns: true,
      error: null,
      feedback: null,
      setQuery: (query) => set({ query }, false, "homepage/setQuery"),
      setCategory: (category) =>
        set({ category }, false, "homepage/setCategory"),
      setLocation: (location) =>
        set({ location }, false, "homepage/setLocation"),
      setOnlyLive: (onlyLive) =>
        set({ onlyLive }, false, "homepage/setOnlyLive"),
      setSortBy: (sortBy) => set({ sortBy }, false, "homepage/setSortBy"),
      toggleMerchantByName: (merchantName) =>
        set(
          (state) => {
            if (state.selectedMerchantName === merchantName) {
              return { selectedMerchantId: null, selectedMerchantName: null }
            }
            const matched = state.merchants.find(
              (m) => m.name.toLowerCase() === merchantName.toLowerCase()
            )
            return {
              selectedMerchantId: matched?.id ?? null,
              selectedMerchantName: merchantName,
            }
          },
          false,
          "homepage/toggleMerchantByName"
        ),
      clearSelectedMerchant: () =>
        set(
          { selectedMerchantId: null, selectedMerchantName: null },
          false,
          "homepage/clearSelectedMerchant"
        ),
      resetFilters: () =>
        set({ ...initialFilters }, false, "homepage/resetFilters"),
      dismissFeedback: () =>
        set({ feedback: null, error: null }, false, "homepage/dismissFeedback"),
      fetchCampaigns: async (options = {}) => {
        const state = get()
        set(
          { isLoadingCampaigns: true, error: null },
          false,
          "homepage/fetchCampaignsStart"
        )

        try {
          const result = await homepageApi.listCampaigns(
            {
              q: state.query.trim() || null,
              category: mapHomepageCategoryToApi(state.category),
              merchantId: state.selectedMerchantId,
              availability: state.onlyLive ? "LIVE" : null,
              sort: mapHomepageSortToApi(state.sortBy),
              cursor: options.cursor ?? null,
              limit: 20,
            },
            options.signal
          )

          if (!result.ok) {
            set(
              {
                isLoadingCampaigns: false,
                error: result.message || "Unable to load campaigns from API.",
              },
              false,
              "homepage/fetchCampaignsError"
            )
            return
          }

          const dtos = result.data.items
          const mapped = dtos.map((dto, index) =>
            mapCampaignDtoToHomepageItem(dto, index)
          )
          const isUnfiltered =
            !state.query.trim() &&
            state.category === "All" &&
            !state.selectedMerchantId &&
            !options.append

          const nextCampaigns = options.append
            ? [...state.campaigns, ...mapped]
            : mapped
          const nextDtos = options.append
            ? [...state.campaignDtos, ...dtos]
            : dtos
          const nextFeatured =
            mapped.find((c) => c.featured) ??
            mapped[0] ??
            state.featuredCampaign
          const nextMerchants =
            isUnfiltered || state.merchants.length === 0
              ? deriveHomepageMerchants(nextDtos)
              : state.merchants

          set(
            {
              campaigns: nextCampaigns,
              campaignDtos: nextDtos,
              featuredCampaign: nextFeatured,
              merchants: nextMerchants,
              nextCursor: result.data.nextCursor,
              serverTime: result.serverTime,
              isLoadingCampaigns: false,
              error: null,
            },
            false,
            "homepage/fetchCampaignsSuccess"
          )
        } catch (err) {
          if (err instanceof DOMException && err.name === "AbortError") {
            return
          }
          set(
            {
              isLoadingCampaigns: false,
              error: "Unable to load campaigns from API.",
            },
            false,
            "homepage/fetchCampaignsException"
          )
        }
      },
      refreshCampaign: async (campaignId, signal) => {
        try {
          const result = await homepageApi.getCampaign(campaignId, signal)
          if (!result.ok) {
            return null
          }

          const dto = result.data
          const updatedUi = mapCampaignDtoToHomepageItem(dto)

          set(
            (state) => ({
              serverTime: result.serverTime,
              campaigns: state.campaigns.map((item) =>
                item.id === updatedUi.id ? updatedUi : item
              ),
              campaignDtos: state.campaignDtos.map((item) =>
                item.id === dto.id ? dto : item
              ),
              featuredCampaign:
                state.featuredCampaign?.id === updatedUi.id
                  ? updatedUi
                  : state.featuredCampaign,
            }),
            false,
            "homepage/refreshCampaignSuccess"
          )

          return dto
        } catch {
          return null
        }
      },
      claimCampaign: async (campaign) => {
        const result = await useVoucherStore
          .getState()
          .claimCampaign(campaign.id, campaign)

        if (!result.ok) {
          set(
            {
              feedback: {
                type: "error",
                message: result.error ?? "Unable to claim voucher.",
              },
            },
            false,
            "homepage/claimRejected"
          )
          return
        }

        await get().refreshCampaign(campaign.id)

        set(
          {
            feedback: {
              type: "success",
              message: `Claimed "${campaign.title}" (${result.voucher?.id})!`,
            },
          },
          false,
          "homepage/claimSuccess"
        )
      },
    }),
    { name: "HomepageStore", enabled: process.env.NODE_ENV === "development" }
  )
)
