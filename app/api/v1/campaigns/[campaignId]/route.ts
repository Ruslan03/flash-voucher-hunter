import { NextRequest } from "next/server"

import {
  apiJson,
  createRequestId,
  isValidOpaqueId,
  requestInvalid,
  serverError,
} from "@/lib/server/v1/http"
import { getCampaignByIdV1 } from "@/lib/server/v1/store"

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ campaignId: string }> }
) {
  const requestId = createRequestId()

  try {
    const { campaignId } = await context.params

    if (!isValidOpaqueId(campaignId)) {
      return requestInvalid("Request fields or headers are invalid.", {
        requestId,
      })
    }

    const result = getCampaignByIdV1(campaignId)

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
