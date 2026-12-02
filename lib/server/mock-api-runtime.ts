import { createMockVoucherApi } from "./mock-voucher-api"

export function mockApiEnabled() {
  if (process.env.NEXT_PUBLIC_API_BASE_URL) return false
  return (
    process.env.NODE_ENV !== "production" ||
    process.env.ENABLE_MOCK_API === "true"
  )
}

export function mockApiDisabledResponse() {
  return Response.json(
    {
      code: "RESOURCE_NOT_FOUND",
      message: "Resource not found.",
      data: null,
      requestId: crypto.randomUUID(),
      serverTime: new Date().toISOString(),
    },
    { status: 404, headers: { "Cache-Control": "no-store" } }
  )
}

const runtime = globalThis as typeof globalThis & {
  voucherDetailMockV1?: ReturnType<typeof createMockVoucherApi>
}

export function getMockVoucherApi() {
  runtime.voucherDetailMockV1 ??= createMockVoucherApi()
  return runtime.voucherDetailMockV1
}
