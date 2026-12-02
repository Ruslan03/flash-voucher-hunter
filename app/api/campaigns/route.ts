import { NextRequest, NextResponse } from "next/server"

import { listCampaigns } from "@/lib/server/mock-db"

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl
  const q = searchParams.get("q")
  const category = searchParams.get("category")
  const merchant = searchParams.get("merchant")

  const result = listCampaigns({ q, category, merchant })

  return NextResponse.json(result)
}
