import type { NextRequest } from "next/server"

import type { Role, SessionActor } from "./types"

export const SESSION_COOKIE_NAME = "fvh_session"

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
  | { ok: true; actor: SessionActor }
  | { ok: false; status: 401 | 403 }

export function authenticateSession(request: NextRequest): SessionActor | null {
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value
  if (!token || token === "expired-session") {
    return null
  }
  return PRESET_SESSIONS[token] ?? null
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

export function hasOutletAccess(actor: SessionActor, outletId: string): boolean {
  if (!actor.merchantId || !actor.outletIds) {
    return false
  }
  return actor.outletIds.includes(outletId)
}
