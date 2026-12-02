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
  merchantId?: string
  merchantName?: string
  outletName?: string
}

export const DEMO_USERS: Record<string, AuthUser> = {
  customer: {
    id: "U-2001",
    name: "Rani Wulandari",
    initials: "RW",
    email: "rani.w@example.com",
    role: "customer",
  },
  cashier: {
    id: "U-3001",
    name: "Dewi Wahyuni",
    initials: "DW",
    email: "dewi@pizzapalazzo.example",
    role: "merchant_cashier",
    merchantId: "M-01",
    merchantName: "Pizza Palazzo",
    outletName: "Senayan City",
  },
  manager: {
    id: "U-3002",
    name: "Hendra Gunawan",
    initials: "HG",
    email: "hendra@pizzapalazzo.example",
    role: "merchant_manager",
    merchantId: "M-01",
    merchantName: "Pizza Palazzo",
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

interface AuthState {
  user: AuthUser | null
  setUser: (user: AuthUser | null) => void
  signInAsDemo: (persona: keyof typeof DEMO_USERS) => void
  signOut: () => void
}

export const useAuthStore = create<AuthState>()(
  devtools(
    persist(
      (set) => ({
        user: DEMO_USERS.customer,
        setUser: (user) => set({ user }, false, "auth/setUser"),
        signInAsDemo: (persona) =>
          set({ user: DEMO_USERS[persona] }, false, `auth/signInAsDemo:${persona}`),
        signOut: () => set({ user: null }, false, "auth/signOut"),
      }),
      {
        name: "fvh-auth-storage",
      }
    ),
    { name: "AuthStore", enabled: process.env.NODE_ENV === "development" }
  )
)
