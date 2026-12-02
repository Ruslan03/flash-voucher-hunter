import type { NextRequest } from "next/server"

import type { Role, SessionActor } from "./types"

export const SESSION_COOKIE_NAME = "fvh_session"

export const DEMO_SESSION_TOKENS: Record<string, string> = {
  rani: "customer-rani",
  bagas: "customer-bagas",
  mei: "customer-mei",
  andi: "customer-andi",
  sari: "customer-sari",
  dewi: "cashier-dewi",
}

// Accept cookies issued by the earlier local demo login.
const LEGACY_SESSION_ALIASES: Record<string, string> = {
  "demo-customer-rani": "customer-rani",
  "demo-customer-bagas": "customer-bagas",
  "demo-customer-mei": "customer-mei",
  "demo-customer-andi": "customer-andi",
  "demo-customer-sari": "customer-sari",
  "demo-merchant-dewi": "cashier-dewi",
}

const PRESET_SESSIONS: Record<string, SessionActor> = {
  "customer-rani": {
    userId: "U-1001",
    name: "Rani",
    email: "rani@example.com",
    role: "CUSTOMER",
  },
  "customer-budi": {
    userId: "U-1002",
    name: "Budi",
    email: "budi@example.com",
    role: "CUSTOMER",
  },
  "customer-bagas": {
    userId: "U-2002",
    name: "Bagas",
    email: "bagas@example.com",
    role: "CUSTOMER",
  },
  "customer-mei": {
    userId: "U-2003",
    name: "Mei",
    email: "mei@example.com",
    role: "CUSTOMER",
  },
  "customer-andi": {
    userId: "U-2004",
    name: "Andi",
    email: "andi@example.com",
    role: "CUSTOMER",
  },
  "customer-sari": {
    userId: "U-2005",
    name: "Sari",
    email: "sari@example.com",
    role: "CUSTOMER",
  },
  "cashier-dewi": {
    userId: "U-3001",
    name: "Dewi",
    email: "dewi@pizzapalazzo.id",
    role: "CASHIER",
    merchantId: "M-01",
    outletIds: ["O-0101"],
  },
  "manager-andi": {
    userId: "U-3002",
    name: "Andi",
    email: "andi@pizzapalazzo.id",
    role: "MERCHANT_MANAGER",
    merchantId: "M-01",
    outletIds: ["O-0101", "O-0102"],
  },
  "cashier-kopi": {
    userId: "U-3003",
    name: "Sari",
    email: "sari@kopisenja.id",
    role: "CASHIER",
    merchantId: "M-02",
    outletIds: ["O-0201"],
  },
}

export type AuthResult =
  { ok: true; actor: SessionActor } | { ok: false; status: 401 | 403 }

export function authenticateSession(request: NextRequest): SessionActor | null {
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value
  if (!token || token === "expired-session") {
    return null
  }
  const canonicalToken = Object.hasOwn(LEGACY_SESSION_ALIASES, token)
    ? LEGACY_SESSION_ALIASES[token]
    : token
  return Object.hasOwn(PRESET_SESSIONS, canonicalToken)
    ? PRESET_SESSIONS[canonicalToken]
    : null
}

export function requireRole(
  request: NextRequest,
  allowedRoles: readonly Role[]
): AuthResult {
  const actor = authenticateSession(request)
  if (!actor) {
    return { ok: false, status: 401 }
  }
  if (!allowedRoles.includes(actor.role)) {
    return { ok: false, status: 403 }
  }
  return { ok: true, actor }
}

export function hasOutletAccess(
  actor: SessionActor,
  outletId: string
): boolean {
  if (!actor.merchantId || !actor.outletIds) {
    return false
  }
  return actor.outletIds.includes(outletId)
}
