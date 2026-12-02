export function redirectIfUnauthorized(status: number) {
  if (status !== 401 || typeof window === "undefined") return
  if (window.location.pathname.replace(/\/$/, "") === "/demo-login") return

  window.location.replace("/demo-login")
}
