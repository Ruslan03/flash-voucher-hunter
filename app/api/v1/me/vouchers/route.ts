import { NextRequest } from "next/server"

import { requireRole } from "@/lib/server/v1/auth"
import {
  apiJson,
  createRequestId,
  forbidden,
  parseLimitParam,
  requestInvalid,
  serverError,
  unauthenticated,
} from "@/lib/server/v1/http"
import { listCustomerVouchersV1 } from "@/lib/server/v1/store"
import type { VoucherStatus } from "@/lib/server/v1/types"

const VALID_STATUSES = new Set<VoucherStatus>(["ACTIVE", "REDEEMED", "EXPIRED"])

const PRIVATE_NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store",
}

export async function GET(request: NextRequest) {
  const requestId = createRequestId()

  try {
    const auth = requireRole(request, ["CUSTOMER"])
    if (!auth.ok) {
      return auth.status === 401
        ? unauthenticated({ requestId, headers: PRIVATE_NO_STORE_HEADERS })
        : forbidden({ requestId, headers: PRIVATE_NO_STORE_HEADERS })
    }

    const { searchParams } = request.nextUrl

    const limitResult = parseLimitParam(searchParams.get("limit"))
    if (!limitResult.ok) {
      return requestInvalid("Request fields or headers are invalid.", {
        requestId,
        headers: PRIVATE_NO_STORE_HEADERS,
      })
    }

    const rawStatus = searchParams.get("status")
    let status: VoucherStatus | null = null
    if (rawStatus !== null && rawStatus !== "") {
      if (!VALID_STATUSES.has(rawStatus as VoucherStatus)) {
        return requestInvalid("Request fields or headers are invalid.", {
          requestId,
          headers: PRIVATE_NO_STORE_HEADERS,
        })
      }
      status = rawStatus as VoucherStatus
    }

    const rawCursor = searchParams.get("cursor")
    const cursor = rawCursor && rawCursor.length > 0 ? rawCursor : null

    const result = listCustomerVouchersV1({
      actor: auth.actor,
      limit: limitResult.value,
      cursor,
      status,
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
