import { NextRequest } from "next/server"

import {
  apiJson,
  createRequestId,
  isValidOpaqueId,
  parseLimitParam,
  requestInvalid,
  serverError,
} from "@/lib/server/v1/http"
import { listCampaignsV1 } from "@/lib/server/v1/store"
import type {
  CampaignAvailability,
  CampaignCategory,
  CampaignSort,
} from "@/lib/server/v1/types"

const VALID_CATEGORIES = new Set<CampaignCategory>([
  "FOOD_BEVERAGE",
  "RETAIL",
  "LIFESTYLE",
])

const VALID_AVAILABILITIES = new Set<CampaignAvailability>([
  "UPCOMING",
  "LIVE",
  "SOLD_OUT",
  "ENDED",
])

const VALID_SORTS = new Set<CampaignSort>([
  "endingSoon",
  "startingSoon",
  "newest",
])

export async function GET(request: NextRequest) {
  const requestId = createRequestId()

  try {
    const { searchParams } = request.nextUrl

    const limitResult = parseLimitParam(searchParams.get("limit"))
    if (!limitResult.ok) {
      return requestInvalid("Request fields or headers are invalid.", {
        requestId,
      })
    }

    const rawCategory = searchParams.get("category")
    let category: CampaignCategory | null = null
    if (rawCategory !== null && rawCategory !== "") {
      if (!VALID_CATEGORIES.has(rawCategory as CampaignCategory)) {
        return requestInvalid("Request fields or headers are invalid.", {
          requestId,
        })
      }
      category = rawCategory as CampaignCategory
    }

    const rawAvailability = searchParams.get("availability")
    let availability: CampaignAvailability | null = null
    if (rawAvailability !== null && rawAvailability !== "") {
      if (!VALID_AVAILABILITIES.has(rawAvailability as CampaignAvailability)) {
        return requestInvalid("Request fields or headers are invalid.", {
          requestId,
        })
      }
      availability = rawAvailability as CampaignAvailability
    }

    const rawSort = searchParams.get("sort")
    let sort: CampaignSort | null = null
    if (rawSort !== null && rawSort !== "") {
      if (!VALID_SORTS.has(rawSort as CampaignSort)) {
        return requestInvalid("Request fields or headers are invalid.", {
          requestId,
        })
      }
      sort = rawSort as CampaignSort
    }

    const rawMerchantId = searchParams.get("merchantId")
    let merchantId: string | null = null
    if (rawMerchantId !== null && rawMerchantId !== "") {
      if (!isValidOpaqueId(rawMerchantId)) {
        return requestInvalid("Request fields or headers are invalid.", {
          requestId,
        })
      }
      merchantId = rawMerchantId
    }

    const cursor = searchParams.get("cursor")
    const q = searchParams.get("q")
    const location = searchParams.get("location")

    const result = listCampaignsV1({
      limit: limitResult.value,
      cursor: cursor && cursor.length > 0 ? cursor : null,
      q,
      category,
      merchantId,
      location,
      availability,
      sort,
    })

    if (!result.ok) {
      return apiJson(result.code, result.message, null, result.status, {
        requestId,
        serverTime: result.serverTime,
      })
    }

    return apiJson(result.code, result.message, result.data, result.status, {
      requestId,
      serverTime: result.serverTime,
    })
  } catch {
    return serverError({ requestId })
  }
}
