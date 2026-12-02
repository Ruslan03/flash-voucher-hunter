"use client"

import * as React from "react"
import Link from "next/link"
import { AlertCircle, Ticket } from "lucide-react"

import { MobileBottomNav } from "@/components/organisms/mobile-bottom-nav"
import { SiteHeader } from "@/components/organisms/site-header"
import { useAuthStore } from "@/stores"
import { useMyVouchersStore } from "../store/use-my-vouchers-store"
import { VoucherQrModal } from "./voucher-qr-modal"
import { VoucherQrPanel } from "./voucher-qr-panel"
import { VoucherStatusTabs } from "./voucher-status-tabs"
import { VoucherTicketCard } from "./voucher-ticket-card"
import { VoucherWalletItem } from "./voucher-wallet-item"

export function MyVouchersView() {
  const user = useAuthStore((s) => s.user)
  const syncSessionCookie = useAuthStore((s) => s.syncSessionCookie)

  const activeTab = useMyVouchersStore((s) => s.activeTab)
  const allVouchers = useMyVouchersStore((s) => s.allVouchers)
  const vouchers = useMyVouchersStore((s) => s.vouchers)
  const counts = useMyVouchersStore((s) => s.counts)
  const selectedVoucherId = useMyVouchersStore((s) => s.selectedVoucherId)
  const campaignDetails = useMyVouchersStore((s) => s.campaignDetails)
  const loadingCampaignIds = useMyVouchersStore((s) => s.loadingCampaignIds)
  const isLoading = useMyVouchersStore((s) => s.isLoading)
  const error = useMyVouchersStore((s) => s.error)
  const isQrModalOpen = useMyVouchersStore((s) => s.isQrModalOpen)
  const loadWallet = useMyVouchersStore((s) => s.loadWallet)
  const setActiveTab = useMyVouchersStore((s) => s.setActiveTab)
  const selectVoucher = useMyVouchersStore((s) => s.selectVoucher)
  const openQrModal = useMyVouchersStore((s) => s.openQrModal)
  const closeQrModal = useMyVouchersStore((s) => s.closeQrModal)

  const [headerQuery, setHeaderQuery] = React.useState("")
  const [headerLocation, setHeaderLocation] = React.useState("Jakarta Selatan")

  React.useEffect(() => {
    syncSessionCookie()
    void loadWallet()
  }, [syncSessionCookie, loadWallet, user?.id])

  const filteredVouchers = React.useMemo(() => {
    const q = headerQuery.trim().toLowerCase()
    if (!q) return vouchers
    return vouchers.filter(
      (v) =>
        v.campaignTitle.toLowerCase().includes(q) ||
        v.merchantName.toLowerCase().includes(q) ||
        v.id.toLowerCase().includes(q)
    )
  }, [vouchers, headerQuery])

  const recentlyCompleted = React.useMemo(() => {
    if (activeTab !== "active") return []
    const q = headerQuery.trim().toLowerCase()
    return allVouchers
      .filter((v) => v.status !== "active")
      .filter(
        (v) =>
          !q ||
          v.campaignTitle.toLowerCase().includes(q) ||
          v.merchantName.toLowerCase().includes(q)
      )
      .slice(0, 4)
  }, [activeTab, allVouchers, headerQuery])

  const selectedVoucher = React.useMemo(
    () =>
      allVouchers.find((v) => v.id === selectedVoucherId) ??
      filteredVouchers[0] ??
      null,
    [allVouchers, filteredVouchers, selectedVoucherId]
  )

  const selectedCampaignDetail = selectedVoucher
    ? (campaignDetails[selectedVoucher.campaignId] ?? null)
    : null
  const isLoadingSelectedDetail = selectedVoucher
    ? Boolean(loadingCampaignIds[selectedVoucher.campaignId])
    : false

  return (
    <div className="min-h-svh bg-background pb-24 text-foreground md:pb-12">
      <div className="hidden md:block">
        <SiteHeader
          query={headerQuery}
          location={headerLocation}
          userInitials={user?.initials ?? "RW"}
          onQueryChange={setHeaderQuery}
          onLocationChange={setHeaderLocation}
        />
      </div>

      <main className="mx-auto max-w-7xl px-4 pt-5 md:px-6 md:pt-8">
        {/* Page Header */}
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground md:text-3xl">
            My Vouchers
          </h1>
          <p className="mt-1 text-sm text-muted-foreground md:hidden">
            Show your QR at the cashier to redeem
          </p>
          <p className="mt-1 hidden text-sm text-muted-foreground md:block">
            Track the status of every voucher you&apos;ve claimed
          </p>
        </div>

        {/* Status Tabs */}
        <div className="mt-5">
          <VoucherStatusTabs
            activeTab={activeTab}
            counts={counts}
            onSelect={(tab) => void setActiveTab(tab)}
          />
        </div>

        {/* Error Banner */}
        {error && (
          <div
            role="alert"
            className="mt-5 flex items-center gap-2.5 rounded-xl border border-destructive/30 bg-status-rejected-bg px-4 py-3 text-sm font-medium text-status-rejected"
          >
            <AlertCircle className="size-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Loading State */}
        {isLoading && filteredVouchers.length === 0 ? (
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-[minmax(0,58%)_minmax(0,42%)]">
            <div className="space-y-3.5">
              {Array.from({ length: 3 }).map((_, index) => (
                <div
                  key={index}
                  className="h-24 animate-pulse rounded-2xl bg-card shadow-xs"
                />
              ))}
            </div>
            <div className="hidden h-112 animate-pulse rounded-3xl bg-card shadow-xs md:block" />
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-[minmax(0,58%)_minmax(0,42%)] md:items-start">
            {/* Left Column: Voucher List */}
            <div className="space-y-6">
              {filteredVouchers.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center">
                  <div className="flex size-12 items-center justify-center rounded-full bg-secondary text-primary">
                    <Ticket className="size-6" />
                  </div>
                  <h2 className="mt-4 text-base font-bold text-foreground">
                    No {activeTab} vouchers yet
                  </h2>
                  <p className="mt-1 max-w-xs text-xs text-muted-foreground">
                    {activeTab === "active"
                      ? "Claim a flash voucher deal to see it ready for in-store redemption here."
                      : `You don't have any ${activeTab} vouchers matching this view.`}
                  </p>
                  <Link
                    href="/"
                    className="mt-5 inline-flex h-10 items-center justify-center rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-brand-night"
                  >
                    Discover flash deals
                  </Link>
                </div>
              ) : (
                <>
                  {/* Mobile Ticket Cards (B3) */}
                  <div className="space-y-3.5 md:hidden">
                    {filteredVouchers.map((voucher) => (
                      <VoucherTicketCard
                        key={voucher.id}
                        voucher={voucher}
                        onShowQr={openQrModal}
                      />
                    ))}
                  </div>

                  {/* Desktop Master List (A4) */}
                  <div className="hidden space-y-3 md:block">
                    {filteredVouchers.map((voucher) => (
                      <VoucherWalletItem
                        key={voucher.id}
                        voucher={voucher}
                        isSelected={selectedVoucher?.id === voucher.id}
                        onSelect={selectVoucher}
                      />
                    ))}
                  </div>
                </>
              )}

              {/* Desktop Recently Completed Section (A4) */}
              {recentlyCompleted.length > 0 && (
                <section className="hidden space-y-3 pt-2 md:block">
                  <h2 className="text-xs font-bold tracking-wide text-muted-foreground uppercase">
                    Recently completed
                  </h2>
                  <div className="space-y-3">
                    {recentlyCompleted.map((voucher) => (
                      <VoucherWalletItem
                        key={voucher.id}
                        voucher={voucher}
                        isSelected={selectedVoucher?.id === voucher.id}
                        onSelect={selectVoucher}
                      />
                    ))}
                  </div>
                </section>
              )}
            </div>

            {/* Right Column: Desktop Sticky QR Preview Panel (A4) */}
            <div className="hidden md:block">
              <VoucherQrPanel
                voucher={selectedVoucher}
                campaignDetail={selectedCampaignDetail}
                isLoadingDetail={isLoadingSelectedDetail}
              />
            </div>
          </div>
        )}
      </main>

      {/* Mobile Full-Screen QR Modal (B4) */}
      <VoucherQrModal
        open={isQrModalOpen}
        voucher={selectedVoucher}
        campaignDetail={selectedCampaignDetail}
        onClose={closeQrModal}
      />

      <MobileBottomNav />
    </div>
  )
}
