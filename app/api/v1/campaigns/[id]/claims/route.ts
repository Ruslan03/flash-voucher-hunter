import {
  getMockVoucherApi,
  mockApiDisabledResponse,
  mockApiEnabled,
} from "@/lib/server/mock-api-runtime"

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!mockApiEnabled()) return mockApiDisabledResponse()
  if ((await request.text()).length > 0) {
    return Response.json(
      {
        code: "REQUEST_INVALID",
        message: "This endpoint does not accept a request body.",
        data: null,
        requestId: crypto.randomUUID(),
        serverTime: new Date().toISOString(),
      },
      { status: 400 }
    )
  }
  const { id } = await context.params
  return getMockVoucherApi().claim(request, id)
}
