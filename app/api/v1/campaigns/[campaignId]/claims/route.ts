import { NextRequest } from "next/server"

import { requireRole } from "@/lib/server/v1/auth"
import {
  apiJson,
  createRequestId,
  forbidden,
  isTrustedOrigin,
  isValidOpaqueId,
  parseIdempotencyKey,
  requestInvalid,
  serverError,
  unauthenticated,
} from "@/lib/server/v1/http"
import { claimCampaignVoucherV1 } from "@/lib/server/v1/store"

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ campaignId: string }> }
) {
  const requestId = createRequestId()

  try {
    const auth = requireRole(request, ["CUSTOMER"])
    if (!auth.ok) {
      return auth.status === 401
        ? unauthenticated({ requestId })
        : forbidden({ requestId })
    }

    if (!isTrustedOrigin(request)) {
      return forbidden({ requestId })
    }

    const { campaignId } = await context.params
    if (!isValidOpaqueId(campaignId)) {
      return requestInvalid("Request fields or headers are invalid.", {
        requestId,
      })
    }

    const idempotencyKey = parseIdempotencyKey(request)
    if (!idempotencyKey) {
      return requestInvalid("Request fields or headers are invalid.", {
        requestId,
      })
    }

    const rawBody = await request.text()
    if (rawBody.trim().length > 0) {
      return requestInvalid("Request fields or headers are invalid.", {
        requestId,
      })
    }

    const result = claimCampaignVoucherV1({
      actor: auth.actor,
      campaignId,
      idempotencyKey,
      requestId,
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
