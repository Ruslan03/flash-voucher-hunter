// @vitest-environment node
import { expect, it } from "vitest"
import { createDemoSession } from "./mock-session"

function request(returnTo: string, origin = "http://localhost:3000") {
  return new Request("http://localhost:3000/api/mock/session", {
    method: "POST",
    headers: { Origin: origin },
    body: new URLSearchParams({ persona: "rani", returnTo }),
  })
}
it("creates an HttpOnly demo session and returns to the local campaign", async () => {
  const response = await createDemoSession(request("/vouchers/C-1001"))
  expect(response.status).toBe(303)
  expect(response.headers.get("Location")).toBe(
    "http://localhost:3000/vouchers/C-1001"
  )
  expect(response.headers.get("Set-Cookie")).toContain(
    "fvh_session=demo-customer-rani"
  )
  expect(response.headers.get("Set-Cookie")).toContain("HttpOnly")
})
it("rejects external origins and redirects safely for external return URLs", async () => {
  expect(
    (await createDemoSession(request("/", "https://evil.example"))).status
  ).toBe(403)
  const response = await createDemoSession(request("//evil.example/path"))
  expect(response.headers.get("Location")).toBe("http://localhost:3000/")
})
