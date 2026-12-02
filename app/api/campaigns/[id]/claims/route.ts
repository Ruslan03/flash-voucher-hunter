import { NextResponse } from "next/server"

import { claimCampaignVoucher } from "@/lib/server/mock-db"

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params
  const result = claimCampaignVoucher(id)

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status })
  }

  return NextResponse.json(
    {
      voucher: result.voucher,
      campaign: result.campaign,
    },
    { status: 201 }
  )
}
