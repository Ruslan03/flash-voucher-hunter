import { NextRequest } from "next/server"

import { requireRole } from "@/lib/server/v1/auth"
import {
  apiJson,
  createRequestId,
  forbidden,
  hasJsonContentType,
  isTrustedOrigin,
  isValidOpaqueId,
  requestInvalid,
  serverError,
  unauthenticated,
} from "@/lib/server/v1/http"
import { validateMerchantVoucherV1 } from "@/lib/server/v1/store"

const ALLOWED_KEYS = new Set(["code", "outletId"])

export async function POST(request: NextRequest) {
  const requestId = createRequestId()

  try {
    const auth = requireRole(request, ["CASHIER", "MERCHANT_MANAGER"])
    if (!auth.ok) {
      return auth.status === 401
        ? unauthenticated({ requestId })
        : forbidden({ requestId })
    }

    if (!isTrustedOrigin(request)) {
      return forbidden({ requestId })
    }

    if (!hasJsonContentType(request)) {
      return requestInvalid("Request fields or headers are invalid.", {
        requestId,
      })
    }

    let body: unknown
    try {
      body = await request.json()
    } catch {
      return requestInvalid("Request fields or headers are invalid.", {
        requestId,
      })
    }

    if (typeof body !== "object" || body === null || Array.isArray(body)) {
      return requestInvalid("Request fields or headers are invalid.", {
        requestId,
      })
    }

    const record = body as Record<string, unknown>
    const keys = Object.keys(record)
    if (
      keys.length !== ALLOWED_KEYS.size ||
      keys.some((k) => !ALLOWED_KEYS.has(k))
    ) {
      return requestInvalid("Request fields or headers are invalid.", {
        requestId,
      })
    }

    const { code, outletId } = record
    if (
      typeof code !== "string" ||
      code.length < 8 ||
      code.length > 256 ||
      typeof outletId !== "string" ||
      !isValidOpaqueId(outletId)
    ) {
      return requestInvalid("Request fields or headers are invalid.", {
        requestId,
      })
    }

    const result = validateMerchantVoucherV1({
      actor: auth.actor,
      code,
      outletId,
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
