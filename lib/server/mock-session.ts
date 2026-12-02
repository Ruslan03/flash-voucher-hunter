export async function createDemoSession(request: Request) {
  const origin = new URL(request.url).origin
  if (request.headers.get("Origin") !== origin)
    return new Response(null, { status: 403 })
  let form: FormData
  try {
    form = await request.formData()
  } catch {
    return new Response(null, { status: 400 })
  }
  const persona = String(form.get("persona") ?? "")
  const sessions: Record<string, string> = {
    rani: "demo-customer-rani",
    bagas: "demo-customer-bagas",
    mei: "demo-customer-mei",
    andi: "demo-customer-andi",
    sari: "demo-customer-sari",
    dewi: "demo-merchant-dewi",
  }
  const session = sessions[persona]
  if (!session) return new Response(null, { status: 400 })
  const requestedPath = String(form.get("returnTo") ?? "/")
  let returnUrl = new URL("/", origin)
  try {
    const candidate = new URL(requestedPath, origin)
    if (requestedPath.startsWith("/") && candidate.origin === origin)
      returnUrl = candidate
  } catch {
    // Invalid return paths fall back to discovery.
  }
  const secure = new URL(request.url).protocol === "https:" ? "; Secure" : ""
  return new Response(null, {
    status: 303,
    headers: {
      Location: returnUrl.href,
      "Set-Cookie": `fvh_session=${session}; Path=/; HttpOnly; SameSite=Lax; Max-Age=86400${secure}`,
      "Cache-Control": "no-store",
    },
  })
}
