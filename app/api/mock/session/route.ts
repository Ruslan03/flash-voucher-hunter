import {
  mockApiDisabledResponse,
  mockApiEnabled,
} from "@/lib/server/mock-api-runtime"
import { createDemoSession } from "@/lib/server/mock-session"

// Local test helper, not part of the backend's authentication contract.
export async function POST(request: Request) {
  if (!mockApiEnabled()) return mockApiDisabledResponse()
  return createDemoSession(request)
}
