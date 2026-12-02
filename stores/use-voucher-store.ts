"use client"

import { create } from "zustand"
import { devtools } from "zustand/middleware"

import type { VoucherStatus } from "@/lib/design-tokens"
import type { MockCampaign } from "@/lib/mock-home-data"

export type WalletTab = Exclude<VoucherStatus, "rejected">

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
  voucher?: ClaimedVoucher
  campaign?: MockCampaign
  error?: string
}

interface VoucherWalletState {
  activeTab: WalletTab
  selectedVoucherId: string | null
  vouchers: ClaimedVoucher[]
  isLoading: boolean
  claimingCampaignId: string | null
  setActiveTab: (tab: WalletTab) => void
  selectVoucher: (voucherId: string | null) => void
  setVouchers: (vouchers: ClaimedVoucher[]) => void
  fetchVouchers: () => Promise<void>
  claimCampaign: (campaignId: string) => Promise<ClaimVoucherResponse>
  addClaimedVoucher: (voucher: ClaimedVoucher) => void
  markVoucherRedeemed: (code: string, redeemedAt: string) => void
}

export const useVoucherStore = create<VoucherWalletState>()(
  devtools(
    (set, get) => ({
      activeTab: "active",
      selectedVoucherId: null,
      vouchers: [],
      isLoading: false,
      claimingCampaignId: null,
      setActiveTab: (activeTab) =>
        set({ activeTab }, false, "vouchers/setActiveTab"),
      selectVoucher: (selectedVoucherId) =>
        set({ selectedVoucherId }, false, "vouchers/selectVoucher"),
      setVouchers: (vouchers) =>
        set({ vouchers }, false, "vouchers/setVouchers"),
      fetchVouchers: async () => {
        set({ isLoading: true }, false, "vouchers/fetchStart")
        try {
          const response = await fetch("/api/me/vouchers", {
            cache: "no-store",
          })
          if (!response.ok) {
            throw new Error("Failed to fetch vouchers")
          }
          const data: { vouchers: ClaimedVoucher[] } = await response.json()
          set(
            {
              vouchers: data.vouchers,
              selectedVoucherId:
                get().selectedVoucherId ?? data.vouchers[0]?.id ?? null,
              isLoading: false,
            },
            false,
            "vouchers/fetchSuccess"
          )
        } catch {
          set({ isLoading: false }, false, "vouchers/fetchError")
        }
      },
      claimCampaign: async (campaignId) => {
        set({ claimingCampaignId: campaignId }, false, "vouchers/claimStart")
        try {
          const response = await fetch(`/api/campaigns/${campaignId}/claims`, {
            method: "POST",
          })
          const data: {
            voucher?: ClaimedVoucher
            campaign?: MockCampaign
            error?: string
          } = await response.json()

          if (!response.ok || !data.voucher) {
            set({ claimingCampaignId: null }, false, "vouchers/claimRejected")
            return {
              ok: false,
              error: data.error ?? "Unable to claim voucher.",
            }
          }

          set(
            (state) => ({
              vouchers: [data.voucher!, ...state.vouchers],
              selectedVoucherId: data.voucher!.id,
              claimingCampaignId: null,
            }),
            false,
            "vouchers/claimSuccess"
          )
          return {
            ok: true,
            voucher: data.voucher,
            campaign: data.campaign,
          }
        } catch {
          set({ claimingCampaignId: null }, false, "vouchers/claimError")
          return {
            ok: false,
            error: "Network error while claiming voucher.",
          }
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
      markVoucherRedeemed: (code, redeemedAt) =>
        set(
          (state) => ({
            vouchers: state.vouchers.map((item) =>
              item.code === code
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
