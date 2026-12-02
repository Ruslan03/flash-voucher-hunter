"use client"

import { create } from "zustand"
import { devtools } from "zustand/middleware"

import { createIdempotencyKey } from "@/lib/api"
import type {
  CampaignDto,
  RedemptionDto,
  ValidationResultDto,
} from "@/lib/server/v1/types"
import {
  getTodayWibRange,
  mapActivityDtoToHistoryItem,
  merchantRedemptionApi,
} from "../api/merchant-redemption-api"
import type {
  HistoryActionFilter,
  HistoryResultFilter,
  RedemptionHistoryItem,
} from "../types"

export interface FetchHistoryOptions {
  outletId?: string | null
  todayOnly?: boolean
  cursor?: string | null
  append?: boolean
}

interface MerchantRedemptionState {
  codeInput: string
  billAmountInput: string
  validationResult: ValidationResultDto | null
  validatedCampaign: CampaignDto | null
  lastRedemption: RedemptionDto | null
  redeemSuccessMessage: string | null
  isValidating: boolean
  isRedeeming: boolean
  errorCode: string | null
  errorMessage: string | null
  // Phase 2: Merchant Activities (GET /api/v1/merchant/activities)
  historyItems: RedemptionHistoryItem[]
  historyNextCursor: string | null
  historyActionFilter: HistoryActionFilter
  historyResultFilter: HistoryResultFilter
  historySearch: string
  isLoadingHistory: boolean
  historyError: string | null
  setCodeInput: (code: string) => void
  setBillAmountInput: (value: string) => void
  setHistoryActionFilter: (
    filter: HistoryActionFilter,
    outletId?: string | null
  ) => void
  setHistoryResultFilter: (
    filter: HistoryResultFilter,
    outletId?: string | null
  ) => void
  setHistorySearch: (search: string) => void
  validateVoucher: (code: string, outletId: string) => Promise<void>
  confirmRedemption: (outletId: string) => Promise<void>
  fetchHistory: (options?: FetchHistoryOptions) => Promise<void>
  loadMoreHistory: (outletId?: string | null) => Promise<void>
  cancelValidation: () => void
  resetAll: () => void
}

export const useMerchantRedemptionStore = create<MerchantRedemptionState>()(
  devtools(
    (set, get) => ({
      codeInput: "",
      billAmountInput: "",
      validationResult: null,
      validatedCampaign: null,
      lastRedemption: null,
      redeemSuccessMessage: null,
      isValidating: false,
      isRedeeming: false,
      errorCode: null,
      errorMessage: null,
      historyItems: [],
      historyNextCursor: null,
      historyActionFilter: "ALL",
      historyResultFilter: "ALL",
      historySearch: "",
      isLoadingHistory: false,
      historyError: null,

      setCodeInput: (codeInput) =>
        set({ codeInput }, false, "merchantRedemption/setCodeInput"),

      setBillAmountInput: (billAmountInput) =>
        set(
          { billAmountInput, errorCode: null, errorMessage: null },
          false,
          "merchantRedemption/setBillAmountInput"
        ),

      setHistoryActionFilter: (historyActionFilter, outletId) => {
        set(
          { historyActionFilter, historyNextCursor: null },
          false,
          "merchantRedemption/setHistoryActionFilter"
        )
        void get().fetchHistory({ outletId })
      },

      setHistoryResultFilter: (historyResultFilter, outletId) => {
        set(
          { historyResultFilter, historyNextCursor: null },
          false,
          "merchantRedemption/setHistoryResultFilter"
        )
        void get().fetchHistory({ outletId })
      },

      setHistorySearch: (historySearch) =>
        set({ historySearch }, false, "merchantRedemption/setHistorySearch"),

      validateVoucher: async (rawCode, outletId) => {
        const code = rawCode.trim()
        if (code.length < 8) {
          set(
            {
              errorCode: "REQUEST_INVALID",
              errorMessage: "Voucher code must be at least 8 characters.",
            },
            false,
            "merchantRedemption/validateInvalidInput"
          )
          return
        }

        set(
          {
            codeInput: code,
            isValidating: true,
            errorCode: null,
            errorMessage: null,
            lastRedemption: null,
            redeemSuccessMessage: null,
          },
          false,
          "merchantRedemption/validateStart"
        )

        const result = await merchantRedemptionApi.validateVoucher(
          code,
          outletId
        )

        if (!result.ok) {
          set(
            {
              isValidating: false,
              validationResult: null,
              validatedCampaign: null,
              errorCode: result.code,
              errorMessage: result.message,
            },
            false,
            "merchantRedemption/validateError"
          )
          return
        }

        let campaign: CampaignDto | null = null
        if (result.data.eligible && result.data.voucher) {
          const campaignRes = await merchantRedemptionApi.getCampaign(
            result.data.voucher.campaignId
          )
          if (campaignRes.ok) {
            campaign = campaignRes.data
          }
        }

        set(
          {
            isValidating: false,
            validationResult: result.data,
            validatedCampaign: campaign,
            billAmountInput:
              result.data.eligible && result.data.minTransactionIdr
                ? String(result.data.minTransactionIdr)
                : "",
            errorCode: null,
            errorMessage: null,
          },
          false,
          "merchantRedemption/validateSuccess"
        )

        void get().fetchHistory({ outletId, todayOnly: true })
      },

      confirmRedemption: async (outletId) => {
        const { validationResult, billAmountInput } = get()
        const voucher = validationResult?.voucher
        if (!validationResult?.eligible || !voucher) {
          return
        }

        const numericBill = Number.parseInt(
          billAmountInput.replace(/[^\d]/g, ""),
          10
        )
        if (!Number.isInteger(numericBill) || numericBill < 0) {
          set(
            {
              errorCode: "REQUEST_INVALID",
              errorMessage: "Enter a valid whole IDR bill amount.",
            },
            false,
            "merchantRedemption/redeemInvalidBill"
          )
          return
        }

        set(
          { isRedeeming: true, errorCode: null, errorMessage: null },
          false,
          "merchantRedemption/redeemStart"
        )

        const idempotencyKey = createIdempotencyKey("rdm")
        const result = await merchantRedemptionApi.redeemVoucher(
          voucher.id,
          outletId,
          numericBill,
          idempotencyKey
        )

        if (!result.ok) {
          set(
            {
              isRedeeming: false,
              errorCode: result.code,
              errorMessage: result.message,
            },
            false,
            "merchantRedemption/redeemRejected"
          )
          void get().fetchHistory({ outletId, todayOnly: true })
          return
        }

        set(
          {
            isRedeeming: false,
            lastRedemption: result.data,
            redeemSuccessMessage: `Voucher ${voucher.id} redeemed for IDR ${result.data.billAmountIdr.toLocaleString("en-US")}.`,
            validationResult: null,
            validatedCampaign: null,
            codeInput: "",
            billAmountInput: "",
            errorCode: null,
            errorMessage: null,
          },
          false,
          "merchantRedemption/redeemSuccess"
        )

        void get().fetchHistory({ outletId, todayOnly: true })
      },

      fetchHistory: async (options = {}) => {
        const state = get()
        set(
          { isLoadingHistory: true, historyError: null },
          false,
          "merchantRedemption/fetchHistoryStart"
        )

        const range = options.todayOnly ? getTodayWibRange() : null
        const result = await merchantRedemptionApi.listActivities({
          outletId: options.outletId ?? null,
          action:
            state.historyActionFilter === "ALL"
              ? null
              : state.historyActionFilter,
          resultCode:
            state.historyResultFilter === "ALL"
              ? null
              : state.historyResultFilter,
          from: range?.from ?? null,
          to: range?.to ?? null,
          cursor: options.cursor ?? null,
          limit: 20,
        })

        if (!result.ok) {
          set(
            {
              isLoadingHistory: false,
              historyError:
                result.message || "Unable to load merchant activities.",
            },
            false,
            "merchantRedemption/fetchHistoryError"
          )
          return
        }

        const mapped = result.data.items.map(mapActivityDtoToHistoryItem)

        set(
          (prev) => ({
            historyItems: options.append
              ? [...prev.historyItems, ...mapped]
              : mapped,
            historyNextCursor: result.data.nextCursor,
            isLoadingHistory: false,
            historyError: null,
          }),
          false,
          "merchantRedemption/fetchHistorySuccess"
        )
      },

      loadMoreHistory: async (outletId = null) => {
        const cursor = get().historyNextCursor
        if (!cursor || get().isLoadingHistory) return
        await get().fetchHistory({ outletId, cursor, append: true })
      },

      cancelValidation: () =>
        set(
          {
            validationResult: null,
            validatedCampaign: null,
            billAmountInput: "",
            errorCode: null,
            errorMessage: null,
            redeemSuccessMessage: null,
          },
          false,
          "merchantRedemption/cancelValidation"
        ),

      resetAll: () =>
        set(
          {
            codeInput: "",
            billAmountInput: "",
            validationResult: null,
            validatedCampaign: null,
            lastRedemption: null,
            redeemSuccessMessage: null,
            errorCode: null,
            errorMessage: null,
          },
          false,
          "merchantRedemption/resetAll"
        ),
    }),
    {
      name: "MerchantRedemptionStore",
      enabled: process.env.NODE_ENV === "development",
    }
  )
)
