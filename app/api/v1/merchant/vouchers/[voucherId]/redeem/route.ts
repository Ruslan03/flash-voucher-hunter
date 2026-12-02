import { NextRequest } from "next/server"

import { requireRole } from "@/lib/server/v1/auth"
import {
  apiJson,
  createRequestId,
  forbidden,
  hasJsonContentType,
  isTrustedOrigin,
  isValidOpaqueId,
  parseIdempotencyKey,
  requestInvalid,
  serverError,
  unauthenticated,
} from "@/lib/server/v1/http"
import { redeemMerchantVoucherV1 } from "@/lib/server/v1/store"

const ALLOWED_KEYS = new Set(["outletId", "billAmountIdr"])
const MAX_MONEY_IDR = 1_000_000_000_000

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ voucherId: string }> }
) {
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

    const { voucherId } = await context.params
    if (!isValidOpaqueId(voucherId)) {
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

    const { outletId, billAmountIdr } = record
    if (
      typeof outletId !== "string" ||
      !isValidOpaqueId(outletId) ||
      typeof billAmountIdr !== "number" ||
      !Number.isInteger(billAmountIdr) ||
      billAmountIdr < 0 ||
      billAmountIdr > MAX_MONEY_IDR
    ) {
      return requestInvalid("Request fields or headers are invalid.", {
        requestId,
      })
    }

    const result = redeemMerchantVoucherV1({
      actor: auth.actor,
      voucherId,
      outletId,
      billAmountIdr,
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
