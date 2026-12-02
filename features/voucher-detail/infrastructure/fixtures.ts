export const campaignData = {
  id: "C-1001",
  merchantId: "M-01",
  merchantName: "Pizza Palazzo",
  category: "FOOD_BEVERAGE",
  title: "Lunch Rush – Pizza 50%",
  benefit: {
    kind: "PERCENTAGE",
    label: "50% off",
    value: 50,
    conditions: "Dine-in pizza orders only.",
  },
  minTransactionIdr: 100000,
  allocation: 100,
  issuedCount: 37,
  remaining: 63,
  startsAt: "2026-11-25T12:00:00+07:00",
  endsAt: "2026-11-25T12:15:00+07:00",
  expiresAt: "2026-11-25T23:59:00+07:00",
  state: "LIVE",
  claimLimitPerCustomer: 1,
  participatingOutletIds: ["O-0101"],
  terms: [
    "Valid for dine-in pizza at participating outlets.",
    "Show voucher before payment.",
  ],
  version: 1,
}

export const voucherData = {
  id: "V-5001",
  campaignId: "C-1001",
  campaignTitle: "Lunch Rush – Pizza 50%",
  merchantName: "Pizza Palazzo",
  status: "ACTIVE",
  claimedAt: "2026-11-25T12:02:12+07:00",
  expiresAt: "2026-11-25T23:59:00+07:00",
  redeemedAt: null,
}

export function envelope(code: string, data: unknown) {
  return {
    code,
    message: "Contract fixture",
    data,
    requestId: "req-test",
    serverTime: "2026-11-25T12:02:12+07:00",
  }
}
