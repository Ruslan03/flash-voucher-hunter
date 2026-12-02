"use client"

import * as React from "react"
import Link from "next/link"
import { Bell, ChevronLeft } from "lucide-react"

import { Badge } from "@/components/atoms/badge"
import { Button } from "@/components/atoms/button"
import { Input } from "@/components/atoms/input"
import { useAuthStore } from "@/stores"
import { useMerchantRedemptionStore } from "../store/use-merchant-redemption-store"
import { QrScannerViewport } from "./qr-scanner-viewport"
import { RedemptionHistoryTable } from "./redemption-history-table"
import { VoucherValidationCard } from "./voucher-validation-card"

export function MerchantRedemptionView() {
  const user = useAuthStore((s) => s.user)
  const outletId = user?.outletId ?? "O-0101"

  const codeInput = useMerchantRedemptionStore((s) => s.codeInput)
  const billAmountInput = useMerchantRedemptionStore((s) => s.billAmountInput)
  const validationResult = useMerchantRedemptionStore((s) => s.validationResult)
  const validatedCampaign = useMerchantRedemptionStore(
    (s) => s.validatedCampaign
  )
  const redeemSuccessMessage = useMerchantRedemptionStore(
    (s) => s.redeemSuccessMessage
  )
  const isValidating = useMerchantRedemptionStore((s) => s.isValidating)
  const isRedeeming = useMerchantRedemptionStore((s) => s.isRedeeming)
  const errorCode = useMerchantRedemptionStore((s) => s.errorCode)
  const errorMessage = useMerchantRedemptionStore((s) => s.errorMessage)
  const historyItems = useMerchantRedemptionStore((s) => s.historyItems)
  const isLoadingHistory = useMerchantRedemptionStore((s) => s.isLoadingHistory)

  const setCodeInput = useMerchantRedemptionStore((s) => s.setCodeInput)
  const setBillAmountInput = useMerchantRedemptionStore(
    (s) => s.setBillAmountInput
  )
  const validateVoucher = useMerchantRedemptionStore((s) => s.validateVoucher)
  const confirmRedemption = useMerchantRedemptionStore(
    (s) => s.confirmRedemption
  )
  const fetchHistory = useMerchantRedemptionStore((s) => s.fetchHistory)
  const cancelValidation = useMerchantRedemptionStore((s) => s.cancelValidation)

  const [showMobileManual, setShowMobileManual] = React.useState(false)

  React.useEffect(() => {
    void fetchHistory({ outletId, todayOnly: true })
  }, [fetchHistory, outletId])

  const handleValidateSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    void validateVoucher(codeInput, outletId)
  }

  const handleScanCode = React.useCallback(
    (decodedText: string) => {
      void validateVoucher(decodedText, outletId)
    },
    [validateVoucher, outletId]
  )

  return (
    <>
      {/* Desktop Merchant Redemption Console (A5) */}
      <div className="hidden min-h-svh flex-col px-8 py-7 md:flex">
        {/* Header Bar */}
        <header className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
              Redeem voucher
            </h1>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Scan the customer&apos;s QR code or enter the voucher code
              manually
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Badge variant="active" className="gap-1.5 px-3.5 py-1.5">
              <span className="size-2 rounded-full bg-success" />
              <span>Terminal online</span>
            </Badge>
            <button
              type="button"
              aria-label="Notifications"
              className="flex size-9 items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors hover:bg-secondary"
            >
              <Bell className="size-4" />
            </button>
          </div>
        </header>

        {/* Phase 1: 2-Column Redemption Workspace */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,46%)_minmax(0,54%)]">
          {/* Left Card: 1 · Scan or enter code */}
          <section className="flex flex-col justify-between rounded-2xl border border-border bg-card p-5 shadow-card">
            <div>
              <h2 className="text-sm font-extrabold text-foreground">
                1 · Scan or enter code
              </h2>

              <div className="mt-3.5">
                <QrScannerViewport
                  variant="desktop"
                  onScan={handleScanCode}
                  helperText="Point the camera at the voucher QR code"
                />
              </div>
            </div>

            <form
              onSubmit={handleValidateSubmit}
              className="mt-4 flex items-center gap-2.5"
            >
              <Input
                type="text"
                value={codeInput}
                onChange={(e) => setCodeInput(e.target.value)}
                placeholder="PZ-LR50-8F3K-2Q9X"
                aria-label="Voucher code"
                className="h-11 flex-1 rounded-xl font-mono text-sm font-semibold tracking-wider"
              />
              <Button
                type="submit"
                size="lg"
                disabled={isValidating || codeInput.trim().length < 8}
                className="h-11 shrink-0 px-5"
              >
                {isValidating ? "Validating..." : "Validate"}
              </Button>
            </form>
          </section>

          {/* Right Card: Validation Result & Confirmation */}
          <VoucherValidationCard
            validationResult={validationResult}
            validatedCampaign={validatedCampaign}
            billAmountInput={billAmountInput}
            isRedeeming={isRedeeming}
            errorCode={errorCode}
            errorMessage={errorMessage}
            redeemSuccessMessage={redeemSuccessMessage}
            onBillAmountChange={setBillAmountInput}
            onConfirmRedemption={() => void confirmRedemption(outletId)}
            onCancel={cancelValidation}
          />
        </div>

        {/* Phase 2: Redemption History · Today Preview */}
        <div className="mt-6">
          <RedemptionHistoryTable
            items={historyItems}
            isLoading={isLoadingHistory}
            title="Redemption history · Today"
            showViewAll
            maxRows={5}
          />
        </div>
      </div>

      {/* Mobile Merchant Scanner Layout (B5) */}
      <div className="flex min-h-svh flex-col bg-[#1A0B3B] md:hidden">
        {/* Top Bar over Camera Viewport */}
        <div className="relative flex items-center justify-center px-4 pt-4 pb-2 text-white">
          <Link
            href="/"
            aria-label="Back to home"
            className="absolute left-4 flex size-9 items-center justify-center rounded-full bg-white/15 text-white"
          >
            <ChevronLeft className="size-5" />
          </Link>
          <div className="text-center">
            <h1 className="text-sm font-extrabold">Redeem voucher</h1>
            <p className="text-[11px] text-white/70">
              {user?.merchantName ?? "Pizza Palazzo"} ·{" "}
              {user?.outletName ?? "Kemang"}
            </p>
          </div>
        </div>

        {/* Full-Bleed Scanner Viewfinder */}
        <QrScannerViewport
          variant="mobile"
          onScan={handleScanCode}
          helperText="Align the customer's QR code within the frame"
        />

        {/* Anchored White Bottom Sheet */}
        <div className="flex flex-1 flex-col justify-between rounded-t-3xl bg-card px-4 pt-3 pb-6 text-foreground shadow-elevated">
          <div>
            <div className="mx-auto mb-3.5 h-1 w-10 rounded-full bg-border" />

            {showMobileManual && (
              <form
                onSubmit={(e) => {
                  handleValidateSubmit(e)
                  setShowMobileManual(false)
                }}
                className="mb-4 flex items-center gap-2"
              >
                <Input
                  type="text"
                  value={codeInput}
                  onChange={(e) => setCodeInput(e.target.value)}
                  placeholder="PZ-LR50-8F3K-2Q9X"
                  aria-label="Manual voucher code"
                  className="h-10 flex-1 rounded-xl font-mono text-xs font-semibold tracking-wider"
                />
                <Button
                  type="submit"
                  size="default"
                  disabled={isValidating || codeInput.trim().length < 8}
                >
                  {isValidating ? "..." : "Validate"}
                </Button>
              </form>
            )}

            <VoucherValidationCard
              compact
              validationResult={validationResult}
              validatedCampaign={validatedCampaign}
              billAmountInput={billAmountInput}
              isRedeeming={isRedeeming}
              errorCode={errorCode}
              errorMessage={errorMessage}
              redeemSuccessMessage={redeemSuccessMessage}
              onBillAmountChange={setBillAmountInput}
              onConfirmRedemption={() => void confirmRedemption(outletId)}
              onCancel={cancelValidation}
            />
          </div>

          {/* Bottom Utility Links */}
          <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-xs font-bold">
            <button
              type="button"
              onClick={() => setShowMobileManual((prev) => !prev)}
              className="text-primary"
            >
              {showMobileManual ? "Hide manual input" : "Enter code manually"}
            </button>
            <Link
              href="/merchant/history"
              className="text-muted-foreground hover:text-foreground"
            >
              History
            </Link>
          </div>
        </div>
      </div>
    </>
  )
}
