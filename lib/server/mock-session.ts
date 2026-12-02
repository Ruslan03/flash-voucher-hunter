import { DEMO_SESSION_TOKENS } from "./v1/auth"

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
  const session = Object.hasOwn(DEMO_SESSION_TOKENS, persona)
    ? DEMO_SESSION_TOKENS[persona]
    : undefined
  if (!session) return new Response(null, { status: 400 })
  const secure = new URL(request.url).protocol === "https:" ? "; Secure" : ""
  return new Response(null, {
    status: 303,
    headers: {
      Location: new URL("/", origin).href,
      "Set-Cookie": `fvh_session=${session}; Path=/; HttpOnly; SameSite=Lax; Max-Age=86400${secure}`,
      "Cache-Control": "no-store",
    },
  })
}
