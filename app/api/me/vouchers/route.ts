import { NextResponse } from "next/server"

import { listVouchers } from "@/lib/server/mock-db"

export async function GET() {
  const vouchers = listVouchers()
  return NextResponse.json({ vouchers })
}
