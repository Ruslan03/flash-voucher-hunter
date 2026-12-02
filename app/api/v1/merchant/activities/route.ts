import { NextRequest } from "next/server"

import { requireRole } from "@/lib/server/v1/auth"
import {
  apiJson,
  createRequestId,
  forbidden,
  isValidOpaqueId,
  parseLimitParam,
  requestInvalid,
  serverError,
  unauthenticated,
} from "@/lib/server/v1/http"
import { listMerchantActivitiesV1 } from "@/lib/server/v1/store"
import type {
  MerchantActivityAction,
  MerchantActivityResultCode,
} from "@/lib/server/v1/types"

const PRIVATE_NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store",
}

const ALLOWED_QUERY_KEYS = new Set([
  "limit",
  "cursor",
  "outletId",
  "action",
  "resultCode",
  "from",
  "to",
])

const VALID_ACTIONS = new Set<MerchantActivityAction>([
  "VOUCHER_VALIDATION",
  "VOUCHER_REDEMPTION",
])

const VALID_RESULT_CODES = new Set<MerchantActivityResultCode>([
  "VALID",
  "INVALID_CODE",
  "EXPIRED",
  "ALREADY_REDEEMED",
  "NOT_HONOURED",
  "REDEEMED",
  "VOUCHER_EXPIRED",
  "BELOW_MINIMUM",
])

const RFC3339_WITH_TZ_REGEX =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/

function isValidRfc3339WithTz(value: string): boolean {
  return RFC3339_WITH_TZ_REGEX.test(value) && !Number.isNaN(Date.parse(value))
}

export async function GET(request: NextRequest) {
  const requestId = createRequestId()

  try {
    const auth = requireRole(request, ["CASHIER", "MERCHANT_MANAGER"])
    if (!auth.ok) {
      return auth.status === 401
        ? unauthenticated({ requestId, headers: PRIVATE_NO_STORE_HEADERS })
        : forbidden({ requestId, headers: PRIVATE_NO_STORE_HEADERS })
    }

    const { searchParams } = request.nextUrl

    // Reject unknown or duplicate query parameters per merchant-activities.md
    const seenKeys = new Set<string>()
    for (const key of searchParams.keys()) {
      if (!ALLOWED_QUERY_KEYS.has(key) || seenKeys.has(key)) {
        return requestInvalid("Request fields or headers are invalid.", {
          requestId,
          headers: PRIVATE_NO_STORE_HEADERS,
        })
      }
      seenKeys.add(key)
    }

    const limitResult = parseLimitParam(searchParams.get("limit"))
    if (!limitResult.ok) {
      return requestInvalid("Request fields or headers are invalid.", {
        requestId,
        headers: PRIVATE_NO_STORE_HEADERS,
      })
    }

    const rawOutletId = searchParams.get("outletId")
    let outletId: string | null = null
    if (rawOutletId !== null) {
      if (!isValidOpaqueId(rawOutletId)) {
        return requestInvalid("Request fields or headers are invalid.", {
          requestId,
          headers: PRIVATE_NO_STORE_HEADERS,
        })
      }
      outletId = rawOutletId
    }

    const rawAction = searchParams.get("action")
    let action: MerchantActivityAction | null = null
    if (rawAction !== null) {
      if (!VALID_ACTIONS.has(rawAction as MerchantActivityAction)) {
        return requestInvalid("Request fields or headers are invalid.", {
          requestId,
          headers: PRIVATE_NO_STORE_HEADERS,
        })
      }
      action = rawAction as MerchantActivityAction
    }

    const rawResultCode = searchParams.get("resultCode")
    let resultCode: MerchantActivityResultCode | null = null
    if (rawResultCode !== null) {
      if (!VALID_RESULT_CODES.has(rawResultCode as MerchantActivityResultCode)) {
        return requestInvalid("Request fields or headers are invalid.", {
          requestId,
          headers: PRIVATE_NO_STORE_HEADERS,
        })
      }
      resultCode = rawResultCode as MerchantActivityResultCode
    }

    const rawFrom = searchParams.get("from")
    let from: string | null = null
    if (rawFrom !== null) {
      if (!isValidRfc3339WithTz(rawFrom)) {
        return requestInvalid("Request fields or headers are invalid.", {
          requestId,
          headers: PRIVATE_NO_STORE_HEADERS,
        })
      }
      from = rawFrom
    }

    const rawTo = searchParams.get("to")
    let to: string | null = null
    if (rawTo !== null) {
      if (!isValidRfc3339WithTz(rawTo)) {
        return requestInvalid("Request fields or headers are invalid.", {
          requestId,
          headers: PRIVATE_NO_STORE_HEADERS,
        })
      }
      to = rawTo
    }

    if (from !== null && to !== null && Date.parse(from) >= Date.parse(to)) {
      return requestInvalid("Request fields or headers are invalid.", {
        requestId,
        headers: PRIVATE_NO_STORE_HEADERS,
      })
    }

    const rawCursor = searchParams.get("cursor")
    const cursor = rawCursor !== null ? rawCursor : null
    if (cursor !== null && cursor.length === 0) {
      return requestInvalid("Request fields or headers are invalid.", {
        requestId,
        headers: PRIVATE_NO_STORE_HEADERS,
      })
    }

    const result = listMerchantActivitiesV1({
      actor: auth.actor,
      limit: limitResult.value,
      cursor,
      outletId,
      action,
      resultCode,
      from,
      to,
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
