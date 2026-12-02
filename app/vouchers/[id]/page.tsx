import { VoucherDetailContainer } from "@/features/voucher-detail"

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return <VoucherDetailContainer key={id} campaignId={id} />
}
