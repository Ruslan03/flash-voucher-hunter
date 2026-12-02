import type { MockCampaign } from "@/lib/mock-home-data"
import type { VoucherDto, VoucherStatus } from "@/lib/server/v1/types"
import type { ClaimedVoucher, WalletTab } from "@/stores/use-voucher-store"

function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean)
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase()
  }
  return name.slice(0, 2).toUpperCase()
}

function formatWibTimeShort(iso: string): string {
  const match = iso.match(/T(\d{2}:\d{2})/)
  return match ? `${match[1]} WIB` : iso
}

export function mapWalletTabToApiStatus(tab: WalletTab): VoucherStatus {
  if (tab === "redeemed") return "REDEEMED"
  if (tab === "expired") return "EXPIRED"
  return "ACTIVE"
}

export function mapVoucherDtoToUi(
  dto: VoucherDto,
  campaignMeta?: Pick<
    MockCampaign,
    "merchantId" | "merchantInitials" | "discountBadge" | "minTransaction"
  >
): ClaimedVoucher {
  const statusMap: Record<VoucherStatus, WalletTab> = {
    ACTIVE: "active",
    REDEEMED: "redeemed",
    EXPIRED: "expired",
  }

  return {
    id: dto.id,
    code: dto.id,
    campaignId: dto.campaignId,
    campaignTitle: dto.campaignTitle,
    merchantId: campaignMeta?.merchantId ?? "",
    merchantName: dto.merchantName,
    merchantInitials:
      campaignMeta?.merchantInitials ?? getInitials(dto.merchantName),
    discountLabel: campaignMeta?.discountBadge ?? "VOUCHER",
    minTransaction: campaignMeta?.minTransaction ?? 0,
    status: statusMap[dto.status],
    claimedAt: formatWibTimeShort(dto.claimedAt),
    expiresAt: `Expires ${formatWibTimeShort(dto.expiresAt)}`,
    redeemedAt: dto.redeemedAt ? formatWibTimeShort(dto.redeemedAt) : undefined,
  }
}
