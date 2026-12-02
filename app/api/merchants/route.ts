import { NextResponse } from "next/server"

import { listMerchants } from "@/lib/server/mock-db"

export async function GET() {
  const merchants = listMerchants()
  return NextResponse.json({ merchants })
}
