"use client"

import { create } from "zustand"
import { devtools, persist } from "zustand/middleware"

export type UserRole =
  | "customer"
  | "merchant_cashier"
  | "merchant_manager"
  | "platform_admin"

export interface AuthUser {
  id: string
  name: string
  initials: string
  email: string
  role: UserRole
  sessionToken?: string
  merchantId?: string
  merchantName?: string
  outletId?: string
  outletName?: string
}

export const DEMO_USERS: Record<string, AuthUser> = {
  customer: {
    id: "U-1001",
    name: "Rani Wulandari",
    initials: "RW",
    email: "rani@example.com",
    role: "customer",
    sessionToken: "customer-rani",
  },
  customerBudi: {
    id: "U-1002",
    name: "Budi Santoso",
    initials: "BS",
    email: "budi@example.com",
    role: "customer",
    sessionToken: "customer-budi",
  },
  cashier: {
    id: "U-3001",
    name: "Dewi Wahyuni",
    initials: "DW",
    email: "dewi@pizzapalazzo.id",
    role: "merchant_cashier",
    sessionToken: "cashier-dewi",
    merchantId: "M-01",
    merchantName: "Pizza Palazzo",
    outletId: "O-0101",
    outletName: "Pizza Palazzo Kemang",
  },
  manager: {
    id: "U-3002",
    name: "Andi Gunawan",
    initials: "AG",
    email: "andi@pizzapalazzo.id",
    role: "merchant_manager",
    sessionToken: "manager-andi",
    merchantId: "M-01",
    merchantName: "Pizza Palazzo",
    outletId: "O-0101",
    outletName: "All outlets",
  },
  admin: {
    id: "U-9001",
    name: "Platform Admin",
    initials: "PA",
    email: "admin@flashvoucherhunter.example",
    role: "platform_admin",
  },
}

function writeSessionCookie(user: AuthUser | null) {
  if (typeof document === "undefined") {
    return
  }
  const token =
    user?.sessionToken ??
    (user?.role === "customer"
      ? "customer-rani"
      : user?.role === "merchant_cashier"
        ? "cashier-dewi"
        : user?.role === "merchant_manager"
          ? "manager-andi"
          : undefined)

  if (token) {
    document.cookie = `fvh_session=${encodeURIComponent(token)}; path=/; SameSite=Lax`
  } else {
    document.cookie =
      "fvh_session=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax"
  }
}

interface AuthState {
  user: AuthUser | null
  setUser: (user: AuthUser | null) => void
  signInAsDemo: (persona: keyof typeof DEMO_USERS) => void
  signOut: () => void
  syncSessionCookie: () => void
}

export const useAuthStore = create<AuthState>()(
  devtools(
    persist(
      (set, get) => ({
        user: DEMO_USERS.customer,
        setUser: (user) => {
          writeSessionCookie(user)
          set({ user }, false, "auth/setUser")
        },
        signInAsDemo: (persona) => {
          const nextUser = DEMO_USERS[persona]
          writeSessionCookie(nextUser)
          set({ user: nextUser }, false, `auth/signInAsDemo:${persona}`)
        },
        signOut: () => {
          writeSessionCookie(null)
          set({ user: null }, false, "auth/signOut")
        },
        syncSessionCookie: () => {
          writeSessionCookie(get().user)
        },
      }),
      {
        name: "fvh-auth-storage",
        onRehydrateStorage: () => (state) => {
          if (state) {
            writeSessionCookie(state.user)
          }
        },
      }
    ),
    { name: "AuthStore", enabled: process.env.NODE_ENV === "development" }
  )
)
