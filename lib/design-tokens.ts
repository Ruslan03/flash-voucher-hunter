export const BRAND_COLORS = [
  {
    name: "Deep Purple",
    hex: "#3D1A8C",
    token: "--brand-purple",
    role: "Primary brand colour",
    swatchClass: "bg-brand-purple",
  },
  {
    name: "Night Purple",
    hex: "#2A0F66",
    token: "--brand-night",
    role: "Dark surfaces, hero & merchant sidebar",
    swatchClass: "bg-brand-night",
  },
  {
    name: "Flash Yellow",
    hex: "#FFC21A",
    token: "--brand-yellow",
    role: "Primary call-to-action & discount badges",
    swatchClass: "bg-brand-yellow",
  },
  {
    name: "Hunt Orange",
    hex: "#FF8A1F",
    token: "--brand-orange",
    role: "Urgency highlights, progress & accents",
    swatchClass: "bg-brand-orange",
  },
  {
    name: "Soft Lilac",
    hex: "#EDE7FA",
    token: "--brand-lilac",
    role: "Secondary surfaces, chips & redeemed pills",
    swatchClass: "bg-brand-lilac",
  },
  {
    name: "Cloud Gray",
    hex: "#F5F4F9",
    token: "--brand-cloud",
    role: "App background canvas",
    swatchClass: "bg-brand-cloud border border-border",
  },
  {
    name: "Success",
    hex: "#12A150",
    token: "--success",
    role: "Active/valid status & redemption confirmation",
    swatchClass: "bg-success",
  },
] as const

export const MERCHANT_BADGES = [
  {
    id: "M-01",
    initials: "PP",
    name: "Pizza Palazzo",
    category: "Italian · Pizza",
    bgClass: "bg-[#D92D20] text-white",
  },
  {
    id: "M-02",
    initials: "KS",
    name: "Kopi Senja",
    category: "Coffee & Tea",
    bgClass: "bg-[#7A4B2A] text-white",
  },
  {
    id: "M-03",
    initials: "SH",
    name: "Sushi Hanabi",
    category: "Japanese",
    bgClass: "bg-[#1D243B] text-white",
  },
  {
    id: "M-04",
    initials: "US",
    name: "Urban Stride",
    category: "Fashion · Footwear",
    bgClass: "bg-[#0F9D8A] text-white",
  },
  {
    id: "M-05",
    initials: "GL",
    name: "Glow Lab",
    category: "Beauty & Care",
    bgClass: "bg-[#E63B7A] text-white",
  },
  {
    id: "M-06",
    initials: "GB",
    name: "Green Bowl",
    category: "Healthy Food",
    bgClass: "bg-[#169C53] text-white",
  },
] as const

export type VoucherStatus = "active" | "redeemed" | "expired" | "rejected"

export const VOUCHER_STATUS_META: Record<
  VoucherStatus,
  { label: string; description: string }
> = {
  active: { label: "ACTIVE", description: "Valid and ready to redeem" },
  redeemed: { label: "REDEEMED", description: "Honoured by merchant" },
  expired: { label: "EXPIRED", description: "Past voucher expiry window" },
  rejected: { label: "REJECTED", description: "Already used or below minimum" },
}
