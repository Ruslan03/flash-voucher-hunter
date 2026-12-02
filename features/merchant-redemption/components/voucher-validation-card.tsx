"use client"

import { AlertCircle, Check, CheckCircle2, ScanLine } from "lucide-react"

import { Button } from "@/components/atoms/button"
import { formatIdr } from "@/lib/mock-home-data"
import type { CampaignDto, ValidationResultDto } from "@/lib/server/v1/types"
import { cn } from "@/lib/utils"
import {
  formatExpiresShort,
  formatTimeHmsWib,
} from "../api/merchant-redemption-api"

interface VoucherValidationCardProps {
  validationResult: ValidationResultDto | null
  validatedCampaign: CampaignDto | null
  billAmountInput: string
  isRedeeming: boolean
  errorCode: string | null
  errorMessage: string | null
  redeemSuccessMessage: string | null
  onBillAmountChange: (value: string) => void
  onConfirmRedemption: () => void
  onCancel: () => void
  compact?: boolean
}

const REJECTION_TITLES: Record<string, string> = {
  ALREADY_REDEEMED: "Voucher already used",
  EXPIRED: "Voucher has expired",
  VOUCHER_EXPIRED: "Voucher has expired",
  NOT_HONOURED: "Not honoured at this outlet",
  INVALID_CODE: "Voucher code not found",
  BELOW_MINIMUM: "Bill amount below minimum",
}

export function VoucherValidationCard({
  validationResult,
  validatedCampaign,
  billAmountInput,
  isRedeeming,
  errorCode,
  errorMessage,
  redeemSuccessMessage,
  onBillAmountChange,
  onConfirmRedemption,
  onCancel,
  compact = false,
}: VoucherValidationCardProps) {
  // Post-redemption confirmation state
  if (redeemSuccessMessage && !validationResult) {
    return (
      <div className="flex h-full flex-col justify-between rounded-2xl border-2 border-success bg-card p-5 shadow-card">
        <div className="flex items-start gap-3 rounded-xl bg-success-subtle px-4 py-3.5 text-status-active">
          <CheckCircle2 className="mt-0.5 size-5 shrink-0" />
          <div>
            <p className="text-sm font-bold">Redemption confirmed</p>
            <p className="mt-0.5 text-xs">{redeemSuccessMessage}</p>
          </div>
        </div>
        <p className="mt-4 text-xs text-muted-foreground">
          The voucher has been marked as redeemed and logged in today&apos;s
          redemption history. Scan or enter the next voucher code to continue.
        </p>
      </div>
    )
  }

  // Idle / Ready state
  if (!validationResult) {
    return (
      <div
        className={cn(
          "flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card text-center",
          compact ? "px-4 py-6" : "min-h-76 p-8"
        )}
      >
        {errorMessage ? (
          <div className="flex w-full items-start gap-3 rounded-xl border border-destructive/30 bg-status-rejected-bg px-4 py-3 text-left text-status-rejected">
            <AlertCircle className="mt-0.5 size-4.5 shrink-0" />
            <div>
              <p className="text-sm font-bold">
                {(errorCode && REJECTION_TITLES[errorCode]) ||
                  "Validation failed"}
              </p>
              <p className="mt-0.5 text-xs">{errorMessage}</p>
            </div>
          </div>
        ) : (
          <>
            <div className="flex size-12 items-center justify-center rounded-2xl bg-secondary text-primary">
              <ScanLine className="size-6" />
            </div>
            <p className="mt-3 text-sm font-bold text-foreground">
              Ready to validate
            </p>
            <p className="mt-1 max-w-xs text-xs text-muted-foreground">
              Scan a QR code or enter a voucher code to validate eligibility and
              confirm redemption.
            </p>
          </>
        )}
      </div>
    )
  }

  // Invalid / Rejected validation result
  if (!validationResult.eligible || !validationResult.voucher) {
    const reason = validationResult.reason
    const title = REJECTION_TITLES[reason] ?? "Voucher cannot be redeemed"
    const detailText =
      reason === "ALREADY_REDEEMED"
        ? "This voucher has already been redeemed and cannot be used again."
        : reason === "EXPIRED"
          ? "This voucher passed its expiration timestamp."
          : reason === "NOT_HONOURED"
            ? "This voucher belongs to a different merchant or non-participating outlet."
            : "No matching voucher was found for the scanned or entered code."

    return (
      <div className="flex h-full flex-col justify-between rounded-2xl border-2 border-destructive/50 bg-card p-5 shadow-card">
        <div>
          <div className="flex items-start gap-3 rounded-xl bg-status-rejected-bg px-4 py-3.5 text-status-rejected">
            <AlertCircle className="mt-0.5 size-5 shrink-0" />
            <div>
              <p className="text-sm font-bold">{title}</p>
              <p className="mt-0.5 text-xs">
                Checked {formatTimeHmsWib(validationResult.validatedAt)} ·{" "}
                {reason}
              </p>
            </div>
          </div>
          <p className="mt-4 text-sm text-muted-foreground">{detailText}</p>
        </div>

        <div className="mt-5">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            className="w-full"
          >
            Clear &amp; scan another
          </Button>
        </div>
      </div>
    )
  }

  // Valid Voucher State
  const voucher = validationResult.voucher
  const minTx = validationResult.minTransactionIdr ?? 0
  const parsedBill = Number.parseInt(
    billAmountInput.replace(/[^\d]/g, "") || "0",
    10
  )
  const isBelowMin = billAmountInput.trim().length > 0 && parsedBill < minTx
  const discountLabel = validatedCampaign?.benefit.label ?? "Campaign benefit"

  return (
    <div
      className={cn(
        "flex flex-col justify-between rounded-2xl bg-card",
        !compact && "border-2 border-success p-5 shadow-card"
      )}
    >
      <div className="space-y-4">
        {/* Soft Green Header Banner */}
        <div className="flex items-center gap-3 rounded-xl bg-success-subtle px-4 py-3 text-status-active">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-success text-white">
            <Check className="size-4.5 stroke-[2.5]" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-extrabold">Voucher is valid</p>
            <p className="tabular-metrics truncate text-xs text-status-active/85">
              Verified {formatTimeHmsWib(validationResult.validatedAt)} · Not
              previously redeemed
            </p>
          </div>
        </div>

        {/* Details Grid */}
        <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-xs">
          <div>
            <dt className="text-muted-foreground">Campaign</dt>
            <dd className="mt-0.5 font-bold text-foreground">
              {voucher.campaignTitle}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Voucher ID</dt>
            <dd className="mt-0.5 font-mono font-bold text-foreground">
              {voucher.id}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Discount</dt>
            <dd className="mt-0.5 font-bold text-foreground">{discountLabel}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Min. transaction</dt>
            <dd className="tabular-metrics mt-0.5 font-bold text-foreground">
              {formatIdr(minTx)}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Expires</dt>
            <dd className="tabular-metrics mt-0.5 font-bold text-foreground">
              {formatExpiresShort(voucher.expiresAt)}
            </dd>
          </div>
          <div>
            <label
              htmlFor="merchant-bill-amount"
              className="block text-muted-foreground"
            >
              Bill amount (before discount)
            </label>
            <div className="relative mt-1">
              <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-xs font-bold text-muted-foreground">
                IDR
              </span>
              <input
                id="merchant-bill-amount"
                type="text"
                inputMode="numeric"
                value={billAmountInput}
                onChange={(e) =>
                  onBillAmountChange(e.target.value.replace(/[^\d]/g, ""))
                }
                placeholder={String(minTx)}
                className={cn(
                  "tabular-metrics h-10 w-full rounded-xl border bg-background pr-3 pl-11 text-sm font-bold text-foreground outline-none transition-colors",
                  isBelowMin || errorCode === "BELOW_MINIMUM"
                    ? "border-destructive ring-2 ring-destructive/20"
                    : "border-primary/60 focus:border-primary focus:ring-2 focus:ring-primary/20"
                )}
              />
            </div>
          </div>
        </dl>

        {/* Inline Below Minimum / Error Feedback */}
        {(isBelowMin || errorMessage) && (
          <div className="flex items-center gap-2 rounded-xl bg-status-rejected-bg px-3 py-2 text-xs font-semibold text-status-rejected">
            <AlertCircle className="size-4 shrink-0" />
            <span>
              {errorMessage ??
                `Bill amount is below the campaign minimum (${formatIdr(minTx)}).`}
            </span>
          </div>
        )}
      </div>

      {/* Action Row */}
      <div className="mt-5 flex items-center gap-2.5">
        <Button
          type="button"
          variant="success"
          size="lg"
          disabled={isRedeeming || !billAmountInput.trim()}
          onClick={onConfirmRedemption}
          className="flex-1"
        >
          <Check className="size-4.5" />
          <span>{isRedeeming ? "Confirming..." : "Confirm redemption"}</span>
        </Button>

        {!compact && (
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={onCancel}
            disabled={isRedeeming}
          >
            Cancel
          </Button>
        )}
      </div>
    </div>
  )
}
