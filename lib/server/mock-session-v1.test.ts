// @vitest-environment node
import { NextRequest } from "next/server"
import { expect, it } from "vitest"

import { GET } from "@/app/api/v1/me/vouchers/route"
import { createDemoSession } from "./mock-session"
import { authenticateSession } from "./v1/auth"

it("accepts the existing demo customer cookie on the v1 wallet endpoint", async () => {
  const request = new NextRequest(
    "http://localhost:3000/api/v1/me/vouchers?limit=20",
    {
      headers: { Cookie: "fvh_session=demo-customer-rani" },
    }
  )
  const response = await GET(request)
  expect(response.status).toBe(200)
  expect(authenticateSession(request)?.userId).toBe("U-1001")
})

it.each(["rani", "bagas", "mei", "andi", "sari"])(
  "issues a %s demo session accepted by the v1 wallet endpoint",
  async (persona) => {
    const login = await createDemoSession(
      new Request("http://localhost:3000/api/mock/session", {
        method: "POST",
        headers: { Origin: "http://localhost:3000" },
        body: new URLSearchParams({ persona, returnTo: "/my-vouchers" }),
      })
    )
    expect(login.status).toBe(303)
    const cookie = login.headers.get("Set-Cookie")!.split(";")[0]
    const request = new NextRequest(
      "http://localhost:3000/api/v1/me/vouchers?limit=20",
      {
        headers: { Cookie: cookie },
      }
    )
    const response = await GET(request)
    expect(response.status).toBe(200)
    expect(cookie).toBe(`fvh_session=customer-${persona}`)
  }
)
