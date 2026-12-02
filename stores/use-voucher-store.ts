"use client"

import { create } from "zustand"
import { devtools } from "zustand/middleware"

import {
  apiClient,
  createIdempotencyKey,
  mapVoucherDtoToUi,
  mapWalletTabToApiStatus,
} from "@/lib/api"
import type { VoucherStatus as UiVoucherStatus } from "@/lib/design-tokens"
import type { MockCampaign } from "@/lib/mock-home-data"
import type { VoucherStatus as ApiVoucherStatus } from "@/lib/server/v1/types"

export type WalletTab = Exclude<UiVoucherStatus, "rejected">

export interface ClaimedVoucher {
  id: string
  code: string
  campaignId: string
  campaignTitle: string
  merchantId: string
  merchantName: string
  merchantInitials: string
  discountLabel: string
  minTransaction: number
  status: WalletTab
  claimedAt: string
  expiresAt: string
  redeemedAt?: string
}

export interface ClaimVoucherResponse {
  ok: boolean
  code?: string
  voucher?: ClaimedVoucher
  error?: string
}

interface VoucherWalletState {
  activeTab: WalletTab
  selectedVoucherId: string | null
  vouchers: ClaimedVoucher[]
  nextCursor: string | null
  serverTime: string | null
  isLoading: boolean
  claimingCampaignId: string | null
  error: string | null
  setActiveTab: (tab: WalletTab) => void
  selectVoucher: (voucherId: string | null) => void
  setVouchers: (vouchers: ClaimedVoucher[]) => void
  fetchVouchers: (options?: {
    status?: ApiVoucherStatus | null
    cursor?: string | null
    append?: boolean
  }) => Promise<void>
  claimCampaign: (
    campaignId: string,
    campaignMeta?: Pick<
      MockCampaign,
      "merchantId" | "merchantInitials" | "discountBadge" | "minTransaction"
    >
  ) => Promise<ClaimVoucherResponse>
  addClaimedVoucher: (voucher: ClaimedVoucher) => void
  markVoucherRedeemed: (voucherIdOrCode: string, redeemedAt: string) => void
}

export const useVoucherStore = create<VoucherWalletState>()(
  devtools(
    (set, get) => ({
      activeTab: "active",
      selectedVoucherId: null,
      vouchers: [],
      nextCursor: null,
      serverTime: null,
      isLoading: false,
      claimingCampaignId: null,
      error: null,
      setActiveTab: (activeTab) => {
        set({ activeTab }, false, "vouchers/setActiveTab")
        void get().fetchVouchers({ status: mapWalletTabToApiStatus(activeTab) })
      },
      selectVoucher: (selectedVoucherId) =>
        set({ selectedVoucherId }, false, "vouchers/selectVoucher"),
      setVouchers: (vouchers) =>
        set({ vouchers }, false, "vouchers/setVouchers"),
      fetchVouchers: async (options = {}) => {
        set({ isLoading: true, error: null }, false, "vouchers/fetchStart")
        const result = await apiClient.listMyVouchers({
          status: options.status ?? null,
          cursor: options.cursor ?? null,
          limit: 20,
        })

        if (!result.ok) {
          set(
            { isLoading: false, error: result.message },
            false,
            "vouchers/fetchError"
          )
          return
        }

        const mapped = result.data.items.map((dto) => mapVoucherDtoToUi(dto))

        const nextVouchers = options.append
          ? [...get().vouchers, ...mapped]
          : mapped

        set(
          {
            vouchers: nextVouchers,
            nextCursor: result.data.nextCursor,
            serverTime: result.serverTime,
            selectedVoucherId:
              get().selectedVoucherId ?? nextVouchers[0]?.id ?? null,
            isLoading: false,
            error: null,
          },
          false,
          "vouchers/fetchSuccess"
        )
      },
      claimCampaign: async (campaignId, campaignMeta) => {
        set(
          { claimingCampaignId: campaignId, error: null },
          false,
          "vouchers/claimStart"
        )

        const idempotencyKey = createIdempotencyKey("clm")
        const result = await apiClient.claimVoucher(campaignId, idempotencyKey)

        if (!result.ok) {
          set(
            { claimingCampaignId: null, error: result.message },
            false,
            "vouchers/claimRejected"
          )
          return {
            ok: false,
            code: result.code,
            error: result.message || "Unable to claim voucher.",
          }
        }

        const claimed = mapVoucherDtoToUi(result.data, campaignMeta)

        set(
          (state) => ({
            vouchers: [
              claimed,
              ...state.vouchers.filter((v) => v.id !== claimed.id),
            ],
            selectedVoucherId: claimed.id,
            serverTime: result.serverTime,
            claimingCampaignId: null,
            error: null,
          }),
          false,
          "vouchers/claimSuccess"
        )

        return {
          ok: true,
          code: result.code,
          voucher: claimed,
        }
      },
      addClaimedVoucher: (voucher) =>
        set(
          (state) => ({
            vouchers: [voucher, ...state.vouchers],
            selectedVoucherId: voucher.id,
          }),
          false,
          "vouchers/addClaimedVoucher"
        ),
      markVoucherRedeemed: (voucherIdOrCode, redeemedAt) =>
        set(
          (state) => ({
            vouchers: state.vouchers.map((item) =>
              item.id === voucherIdOrCode || item.code === voucherIdOrCode
                ? { ...item, status: "redeemed", redeemedAt }
                : item
            ),
          }),
          false,
          "vouchers/markVoucherRedeemed"
        ),
    }),
    { name: "VoucherStore", enabled: process.env.NODE_ENV === "development" }
  )
)
