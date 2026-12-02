import { NextRequest } from "next/server"

import { requireRole } from "@/lib/server/v1/auth"
import {
  apiJson,
  createRequestId,
  forbidden,
  isValidOpaqueId,
  requestInvalid,
  serverError,
  unauthenticated,
} from "@/lib/server/v1/http"
import { getCustomerVoucherDetailV1 } from "@/lib/server/v1/store"

const PRIVATE_NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store",
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ voucherId: string }> }
) {
  const requestId = createRequestId()

  try {
    const auth = requireRole(request, ["CUSTOMER"])
    if (!auth.ok) {
      return auth.status === 401
        ? unauthenticated({ requestId, headers: PRIVATE_NO_STORE_HEADERS })
        : forbidden({ requestId, headers: PRIVATE_NO_STORE_HEADERS })
    }

    if (Array.from(request.nextUrl.searchParams.keys()).length > 0) {
      return requestInvalid("Request fields or headers are invalid.", {
        requestId,
        headers: PRIVATE_NO_STORE_HEADERS,
      })
    }

    const { voucherId } = await context.params
    if (!isValidOpaqueId(voucherId)) {
      return requestInvalid("Request fields or headers are invalid.", {
        requestId,
        headers: PRIVATE_NO_STORE_HEADERS,
      })
    }

    const result = getCustomerVoucherDetailV1({
      actor: auth.actor,
      voucherId,
    })

    if (!result.ok) {
      return apiJson(result.code, result.message, null, result.status, {
        requestId,
        serverTime: result.serverTime,
        headers: PRIVATE_NO_STORE_HEADERS,
      })
    }

    return apiJson(result.code, result.message, result.data, result.status, {
      requestId,
      serverTime: result.serverTime,
      headers: PRIVATE_NO_STORE_HEADERS,
    })
  } catch {
    return serverError({ requestId, headers: PRIVATE_NO_STORE_HEADERS })
  }
}
