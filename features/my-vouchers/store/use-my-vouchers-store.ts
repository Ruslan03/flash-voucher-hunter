"use client"

import { create } from "zustand"
import { devtools } from "zustand/middleware"

import type { CampaignDto, VoucherPresentationDto } from "@/lib/server/v1/types"
import {
  computeTabCounts,
  mapTabToApiStatus,
  mapVoucherDtoToMyVoucherItem,
  myVouchersApi,
} from "../api/my-vouchers-api"
import type { MyVoucherItem, MyVoucherTab, VoucherTabCounts } from "../types"

interface MyVouchersState {
  activeTab: MyVoucherTab
  allVouchers: MyVoucherItem[]
  vouchers: MyVoucherItem[]
  counts: VoucherTabCounts
  selectedVoucherId: string | null
  voucherDetails: Record<string, VoucherPresentationDto>
  campaignDetails: Record<string, CampaignDto>
  loadingCampaignIds: Record<string, boolean>
  isLoading: boolean
  error: string | null
  isQrModalOpen: boolean
  serverTime: string | null
  loadWallet: () => Promise<void>
  setActiveTab: (tab: MyVoucherTab) => Promise<void>
  selectVoucher: (voucherId: string) => void
  openQrModal: (voucherId: string) => void
  closeQrModal: () => void
  ensureVoucherPresentation: (
    voucherId: string
  ) => Promise<VoucherPresentationDto | null>
  ensureCampaignDetail: (campaignId: string) => Promise<CampaignDto | null>
}

export const useMyVouchersStore = create<MyVouchersState>()(
  devtools(
    (set, get) => ({
      activeTab: "active",
      allVouchers: [],
      vouchers: [],
      counts: { active: 0, redeemed: 0, expired: 0 },
      selectedVoucherId: null,
      voucherDetails: {},
      campaignDetails: {},
      loadingCampaignIds: {},
      isLoading: true,
      error: null,
      isQrModalOpen: false,
      serverTime: null,

      loadWallet: async () => {
        const currentTab = get().activeTab
        set({ isLoading: true, error: null }, false, "myVouchers/loadStart")

        const [allResult, tabResult] = await Promise.all([
          myVouchersApi.listMyVouchers({ limit: 100 }),
          myVouchersApi.listMyVouchers({
            status: mapTabToApiStatus(currentTab),
            limit: 50,
          }),
        ])

        if (!allResult.ok) {
          set(
            {
              isLoading: false,
              error: allResult.message || "Unable to load your vouchers.",
            },
            false,
            "myVouchers/loadError"
          )
          return
        }

        const serverTime = allResult.serverTime
        const allItems = allResult.data.items.map((dto) =>
          mapVoucherDtoToMyVoucherItem(dto, serverTime)
        )
        const tabItems = tabResult.ok
          ? tabResult.data.items.map((dto) =>
              mapVoucherDtoToMyVoucherItem(dto, tabResult.serverTime)
            )
          : allItems.filter((item) => item.status === currentTab)

        const counts = computeTabCounts(allItems)
        const currentSelected = get().selectedVoucherId
        const hasCurrent = allItems.some((item) => item.id === currentSelected)
        const nextSelected = hasCurrent
          ? currentSelected
          : (tabItems[0]?.id ?? allItems[0]?.id ?? null)

        set(
          {
            allVouchers: allItems,
            vouchers: tabItems,
            counts,
            selectedVoucherId: nextSelected,
            serverTime,
            isLoading: false,
            error: null,
          },
          false,
          "myVouchers/loadSuccess"
        )

        const selectedItem = allItems.find((item) => item.id === nextSelected)
        if (selectedItem) {
          void get().ensureVoucherPresentation(selectedItem.id)
          void get().ensureCampaignDetail(selectedItem.campaignId)
        }
      },

      setActiveTab: async (tab) => {
        set(
          { activeTab: tab, isLoading: true, error: null },
          false,
          "myVouchers/setActiveTab"
        )

        const result = await myVouchersApi.listMyVouchers({
          status: mapTabToApiStatus(tab),
          limit: 50,
        })

        if (!result.ok) {
          set(
            {
              isLoading: false,
              error: result.message || "Unable to filter vouchers.",
            },
            false,
            "myVouchers/tabError"
          )
          return
        }

        const tabItems = result.data.items.map((dto) =>
          mapVoucherDtoToMyVoucherItem(dto, result.serverTime)
        )
        const nextSelected = tabItems[0]?.id ?? get().selectedVoucherId

        set(
          {
            vouchers: tabItems,
            selectedVoucherId: nextSelected,
            serverTime: result.serverTime,
            isLoading: false,
            error: null,
          },
          false,
          "myVouchers/tabSuccess"
        )

        const selectedItem = tabItems.find((item) => item.id === nextSelected)
        if (selectedItem) {
          void get().ensureVoucherPresentation(selectedItem.id)
          void get().ensureCampaignDetail(selectedItem.campaignId)
        }
      },

      selectVoucher: (voucherId) => {
        set(
          { selectedVoucherId: voucherId },
          false,
          "myVouchers/selectVoucher"
        )
        const item =
          get().allVouchers.find((v) => v.id === voucherId) ??
          get().vouchers.find((v) => v.id === voucherId)
        if (item) {
          void get().ensureVoucherPresentation(item.id)
          void get().ensureCampaignDetail(item.campaignId)
        }
      },

      openQrModal: (voucherId) => {
        get().selectVoucher(voucherId)
        set({ isQrModalOpen: true }, false, "myVouchers/openQrModal")
      },

      closeQrModal: () =>
        set({ isQrModalOpen: false }, false, "myVouchers/closeQrModal"),

      ensureVoucherPresentation: async (voucherId) => {
        const cached = get().voucherDetails[voucherId]
        if (cached) {
          return cached
        }
        const result = await myVouchersApi.getVoucherDetail(voucherId)
        if (!result.ok) {
          return null
        }
        set(
          (state) => ({
            voucherDetails: {
              ...state.voucherDetails,
              [voucherId]: result.data,
            },
            allVouchers: state.allVouchers.map((v) =>
              v.id === voucherId ? { ...v, qrValue: result.data.qrValue } : v
            ),
            vouchers: state.vouchers.map((v) =>
              v.id === voucherId ? { ...v, qrValue: result.data.qrValue } : v
            ),
          }),
          false,
          "myVouchers/fetchVoucherDetailSuccess"
        )
        return result.data
      },

      ensureCampaignDetail: async (campaignId) => {
        const cached = get().campaignDetails[campaignId]
        if (cached) {
          return cached
        }
        if (get().loadingCampaignIds[campaignId]) {
          return null
        }

        set(
          (state) => ({
            loadingCampaignIds: {
              ...state.loadingCampaignIds,
              [campaignId]: true,
            },
          }),
          false,
          "myVouchers/fetchCampaignDetailStart"
        )

        const result = await myVouchersApi.getCampaign(campaignId)

        set(
          (state) => {
            const nextLoading = { ...state.loadingCampaignIds }
            delete nextLoading[campaignId]
            return {
              loadingCampaignIds: nextLoading,
              campaignDetails: result.ok
                ? { ...state.campaignDetails, [campaignId]: result.data }
                : state.campaignDetails,
            }
          },
          false,
          result.ok
            ? "myVouchers/fetchCampaignDetailSuccess"
            : "myVouchers/fetchCampaignDetailError"
        )

        return result.ok ? result.data : null
      },
    }),
    {
      name: "MyVouchersStore",
      enabled: process.env.NODE_ENV === "development",
    }
  )
)
