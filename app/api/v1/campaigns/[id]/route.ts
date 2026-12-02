import {
  getMockVoucherApi,
  mockApiDisabledResponse,
  mockApiEnabled,
} from "@/lib/server/mock-api-runtime"

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!mockApiEnabled()) return mockApiDisabledResponse()
  const { id } = await context.params
  return getMockVoucherApi().getCampaign(id)
}
