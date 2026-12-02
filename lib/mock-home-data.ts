export type DealArtworkType =
  | "pizza"
  | "coffee"
  | "burger"
  | "salad"
  | "sneaker"
  | "sushi"
  | "skincare"
  | "boba"

export type MerchantTone =
  | "destructive"
  | "orange"
  | "night"
  | "success"
  | "purple"
  | "yellow"

export interface MockMerchant {
  id: string
  initials: string
  name: string
  category: string
  activeOffers: number
  tone: MerchantTone
}

export interface MockCampaign {
  id: string
  merchantId: string
  merchantName: string
  merchantInitials: string
  merchantTone: MerchantTone
  title: string
  category: string
  discountBadge: string
  status: "live" | "upcoming"
  minTransaction: number
  remaining: number
  allocation: number
  timeLabel: string
  artwork: DealArtworkType
  section: "flash" | "recommended"
  featured?: boolean
}

export const HOME_CATEGORIES = [
  "All",
  "Food & Drink",
  "Coffee & Tea",
  "Fashion",
  "Beauty",
  "Lifestyle",
  "Groceries",
  "Entertainment",
] as const

export const JAKARTA_LOCATIONS = [
  "Jakarta Selatan",
  "Jakarta Pusat",
  "Jakarta Barat",
  "Jakarta Utara",
  "Jakarta Timur",
] as const

export const POPULAR_MERCHANTS: MockMerchant[] = [
  {
    id: "M-01",
    initials: "PP",
    name: "Pizza Palazzo",
    category: "Italian · Pizza",
    activeOffers: 3,
    tone: "destructive",
  },
  {
    id: "M-02",
    initials: "KS",
    name: "Kopi Senja",
    category: "Coffee & Tea",
    activeOffers: 5,
    tone: "orange",
  },
  {
    id: "M-03",
    initials: "SH",
    name: "Sushi Hanabi",
    category: "Japanese",
    activeOffers: 2,
    tone: "night",
  },
  {
    id: "M-04",
    initials: "US",
    name: "Urban Stride",
    category: "Fashion · Footwear",
    activeOffers: 4,
    tone: "success",
  },
  {
    id: "M-05",
    initials: "GL",
    name: "Glow Lab",
    category: "Beauty & Care",
    activeOffers: 3,
    tone: "purple",
  },
  {
    id: "M-06",
    initials: "GB",
    name: "Green Bowl",
    category: "Healthy Food",
    activeOffers: 2,
    tone: "success",
  },
]

export const HOME_CAMPAIGNS: MockCampaign[] = [
  {
    id: "C-1001",
    merchantId: "M-01",
    merchantName: "Pizza Palazzo",
    merchantInitials: "PP",
    merchantTone: "destructive",
    title: "Lunch Rush – Pizza 50%",
    category: "Food & Drink",
    discountBadge: "50% OFF",
    status: "live",
    minTransaction: 100000,
    remaining: 63,
    allocation: 100,
    timeLabel: "Ends 12:15 WIB",
    artwork: "pizza",
    section: "flash",
    featured: true,
  },
  {
    id: "C-1002",
    merchantId: "M-02",
    merchantName: "Kopi Senja",
    merchantInitials: "KS",
    merchantTone: "orange",
    title: "Afternoon Latte – Buy 1 Get 1",
    category: "Coffee & Tea",
    discountBadge: "B1G1",
    status: "live",
    minTransaction: 45000,
    remaining: 212,
    allocation: 500,
    timeLabel: "Ends 17:00 WIB",
    artwork: "coffee",
    section: "flash",
  },
  {
    id: "C-1006",
    merchantId: "M-07",
    merchantName: "Burger Barn",
    merchantInitials: "BB",
    merchantTone: "orange",
    title: "Combo Crunch – 25% Off",
    category: "Food & Drink",
    discountBadge: "25% OFF",
    status: "live",
    minTransaction: 80000,
    remaining: 140,
    allocation: 300,
    timeLabel: "Ends 14:00 WIB",
    artwork: "burger",
    section: "flash",
  },
  {
    id: "C-1007",
    merchantId: "M-06",
    merchantName: "Green Bowl",
    merchantInitials: "GB",
    merchantTone: "success",
    title: "Bowl + Free Cold Brew",
    category: "Food & Drink",
    discountBadge: "FREE DRINK",
    status: "live",
    minTransaction: 75000,
    remaining: 33,
    allocation: 120,
    timeLabel: "Ends 15:30 WIB",
    artwork: "salad",
    section: "flash",
  },
  {
    id: "C-1004",
    merchantId: "M-04",
    merchantName: "Urban Stride",
    merchantInitials: "US",
    merchantTone: "success",
    title: "Weekend Drop – IDR 150K Off",
    category: "Fashion",
    discountBadge: "IDR 150K",
    status: "live",
    minTransaction: 899000,
    remaining: 27,
    allocation: 60,
    timeLabel: "Ends 21:00 WIB",
    artwork: "sneaker",
    section: "recommended",
  },
  {
    id: "C-1003",
    merchantId: "M-03",
    merchantName: "Sushi Hanabi",
    merchantInitials: "SH",
    merchantTone: "night",
    title: "Omakase Set – 30% Off",
    category: "Food & Drink",
    discountBadge: "30% OFF",
    status: "upcoming",
    minTransaction: 250000,
    remaining: 48,
    allocation: 80,
    timeLabel: "Starts 18:00 WIB",
    artwork: "sushi",
    section: "recommended",
  },
  {
    id: "C-1005",
    merchantId: "M-05",
    merchantName: "Glow Lab",
    merchantInitials: "GL",
    merchantTone: "purple",
    title: "Skincare Hour – 40% Off",
    category: "Beauty",
    discountBadge: "40% OFF",
    status: "upcoming",
    minTransaction: 200000,
    remaining: 91,
    allocation: 150,
    timeLabel: "Starts 14:00 WIB",
    artwork: "skincare",
    section: "recommended",
  },
  {
    id: "C-1008",
    merchantId: "M-08",
    merchantName: "Boba Moon",
    merchantInitials: "BM",
    merchantTone: "purple",
    title: "Boba Moon – 2 for 1",
    category: "Coffee & Tea",
    discountBadge: "2 FOR 1",
    status: "live",
    minTransaction: 50000,
    remaining: 170,
    allocation: 400,
    timeLabel: "Ends 19:00 WIB",
    artwork: "boba",
    section: "recommended",
  },
]

export function formatIdr(amount: number): string {
  return `IDR ${amount.toLocaleString("en-US")}`
}
