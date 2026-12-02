import crypto from "node:crypto"
import { NextRequest, NextResponse } from "next/server"

import type { ApiEnvelope } from "./types"

const WIB_OFFSET_MS = 7 * 60 * 60 * 1000
const ALLOWED_LOCAL_ORIGINS = new Set([
  "http://localhost:3000",
  "http://127.0.0.1:3000",
])

export function formatWibIso(date: Date = new Date()): string {
  const shifted = new Date(date.getTime() + WIB_OFFSET_MS)
  const year = shifted.getUTCFullYear()
  const month = String(shifted.getUTCMonth() + 1).padStart(2, "0")
  const day = String(shifted.getUTCDate()).padStart(2, "0")
  const hours = String(shifted.getUTCHours()).padStart(2, "0")
  const minutes = String(shifted.getUTCMinutes()).padStart(2, "0")
  const seconds = String(shifted.getUTCSeconds()).padStart(2, "0")
  return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}+07:00`
}

export function createRequestId(): string {
  return `req-${crypto.randomUUID()}`
}

export interface ApiJsonOptions {
  requestId?: string
  serverTime?: string
  headers?: HeadersInit
}

export function apiJson<T>(
  code: string,
  message: string,
  data: T,
  status: number,
  options: ApiJsonOptions = {}
): NextResponse<ApiEnvelope<T>> {
  const body: ApiEnvelope<T> = {
    code,
    message,
    data,
    requestId: options.requestId ?? createRequestId(),
    serverTime: options.serverTime ?? formatWibIso(),
  }
  return NextResponse.json(body, {
    status,
    headers: options.headers,
  })
}

export function requestInvalid(
  message = "Request fields or headers are invalid.",
  options?: ApiJsonOptions
) {
  return apiJson("REQUEST_INVALID", message, null, 400, options)
}

export function unauthenticated(options?: ApiJsonOptions) {
  return apiJson("UNAUTHENTICATED", "Sign in to continue.", null, 401, options)
}

export function forbidden(options?: ApiJsonOptions) {
  return apiJson(
    "FORBIDDEN",
    "This action is outside your access scope.",
    null,
    403,
    options
  )
}

export function resourceNotFound(options?: ApiJsonOptions) {
  return apiJson("RESOURCE_NOT_FOUND", "Resource not found.", null, 404, options)
}

export function serverError(options?: ApiJsonOptions) {
  return apiJson(
    "SERVER_ERROR",
    "An unexpected error occurred.",
    null,
    500,
    options
  )
}

export function isTrustedOrigin(request: NextRequest): boolean {
  const origin = request.headers.get("origin")
  if (!origin) {
    return false
  }
  if (ALLOWED_LOCAL_ORIGINS.has(origin)) {
    return true
  }
  const host = request.headers.get("host")
  if (!host) {
    return false
  }
  return origin === `http://${host}` || origin === `https://${host}`
}

export function isValidOpaqueId(value: string): boolean {
  return (
    typeof value === "string" &&
    value.length >= 1 &&
    value.length <= 80 &&
    value.trim() === value &&
    !/\s/.test(value)
  )
}

export function parseIdempotencyKey(request: NextRequest): string | null {
  const key = request.headers.get("idempotency-key")
  if (!key) {
    return null
  }
  const trimmed = key.trim()
  if (trimmed.length < 16 || trimmed.length > 128 || trimmed !== key) {
    return null
  }
  return trimmed
}

export function hasJsonContentType(request: NextRequest): boolean {
  const contentType = request.headers.get("content-type") ?? ""
  return contentType.toLowerCase().includes("application/json")
}

export function parseLimitParam(
  raw: string | null
): { ok: true; value: number } | { ok: false } {
  if (raw === null) {
    return { ok: true, value: 20 }
  }
  if (!/^\d+$/.test(raw)) {
    return { ok: false }
  }
  const parsed = Number.parseInt(raw, 10)
  if (!Number.isSafeInteger(parsed) || parsed < 1 || parsed > 100) {
    return { ok: false }
  }
  return { ok: true, value: parsed }
}

export function encodeCursor(payload: Record<string, unknown>): string {
  return Buffer.from(JSON.stringify(payload), "utf8").toString("base64url")
}

export function decodeCursor<T extends Record<string, unknown>>(
  raw: string
): T | null {
  if (!raw || raw.length > 512) {
    return null
  }
  try {
    const decoded = Buffer.from(raw, "base64url").toString("utf8")
    const parsed: unknown = JSON.parse(decoded)
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
      return null
    }
    return parsed as T
  } catch {
    return null
  }
}

export function sha256Hex(input: string): string {
  return crypto.createHash("sha256").update(input, "utf8").digest("hex")
}
