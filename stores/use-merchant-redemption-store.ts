"use client"

import { create } from "zustand"
import { devtools } from "zustand/middleware"

import { apiClient, createIdempotencyKey } from "@/lib/api"
import type {
  RedemptionDto,
  ValidationResultDto,
} from "@/lib/server/v1/types"

interface MerchantRedemptionState {
  validationResult: ValidationResultDto | null
  lastRedemption: RedemptionDto | null
  isValidating: boolean
  isRedeeming: boolean
  errorCode: string | null
  errorMessage: string | null
  validateVoucher: (code: string, outletId: string) => Promise<ValidationResultDto | null>
  redeemVoucher: (
    voucherId: string,
    outletId: string,
    billAmountIdr: number,
    idempotencyKey?: string
  ) => Promise<RedemptionDto | null>
  reset: () => void
}

export const useMerchantRedemptionStore = create<MerchantRedemptionState>()(
  devtools(
    (set) => ({
      validationResult: null,
      lastRedemption: null,
      isValidating: false,
      isRedeeming: false,
      errorCode: null,
      errorMessage: null,
      validateVoucher: async (code, outletId) => {
        set(
          { isValidating: true, errorCode: null, errorMessage: null },
          false,
          "merchantRedemption/validateStart"
        )
        const result = await apiClient.validateMerchantVoucher({
          code,
          outletId,
        })

        if (!result.ok) {
          set(
            {
              isValidating: false,
              validationResult: null,
              errorCode: result.code,
              errorMessage: result.message,
            },
            false,
            "merchantRedemption/validateError"
          )
          return null
        }

        set(
          {
            isValidating: false,
            validationResult: result.data,
            errorCode: null,
            errorMessage: null,
          },
          false,
          "merchantRedemption/validateSuccess"
        )
        return result.data
      },
      redeemVoucher: async (
        voucherId,
        outletId,
        billAmountIdr,
        idempotencyKey = createIdempotencyKey("rdm")
      ) => {
        set(
          { isRedeeming: true, errorCode: null, errorMessage: null },
          false,
          "merchantRedemption/redeemStart"
        )
        const result = await apiClient.redeemMerchantVoucher(
          voucherId,
          { outletId, billAmountIdr },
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
            "merchantRedemption/redeemError"
          )
          return null
        }

        set(
          {
            isRedeeming: false,
            lastRedemption: result.data,
            errorCode: null,
            errorMessage: null,
          },
          false,
          "merchantRedemption/redeemSuccess"
        )
        return result.data
      },
      reset: () =>
        set(
          {
            validationResult: null,
            lastRedemption: null,
            isValidating: false,
            isRedeeming: false,
            errorCode: null,
            errorMessage: null,
          },
          false,
          "merchantRedemption/reset"
        ),
    }),
    {
      name: "MerchantRedemptionStore",
      enabled: process.env.NODE_ENV === "development",
    }
  )
)
