import { notFound } from "next/navigation"
import { mockApiEnabled } from "@/lib/server/mock-api-runtime"

export default async function DemoLogin({
  searchParams,
}: {
  searchParams: Promise<{ returnTo?: string }>
}) {
  if (!mockApiEnabled()) notFound()
  const { returnTo } = await searchParams
  return (
    <main className="mx-auto mt-12 max-w-md space-y-5 rounded-2xl border bg-card p-6 shadow-card">
      <h1 className="text-2xl">Demo sign in</h1>
      <p className="text-sm text-muted-foreground">
        Local mock accounts for testing voucher claims. These are not real
        accounts.
      </p>
      <form action="/api/mock/session" method="post" className="space-y-4">
        <input
          type="hidden"
          name="returnTo"
          value={returnTo ?? "/vouchers/C-1001"}
        />
        <label htmlFor="persona" className="block text-sm font-semibold">
          Account
        </label>
        <select
          id="persona"
          name="persona"
          className="w-full rounded-xl border bg-background p-3"
        >
          <option value="rani">Rani — Customer</option>
          <option value="bagas">Bagas — Customer</option>
          <option value="mei">Mei — Customer</option>
          <option value="andi">Andi — Customer</option>
          <option value="sari">Sari — Customer</option>
          <option value="dewi">Dewi — Merchant (claim forbidden)</option>
        </select>
        <button
          type="submit"
          className="w-full rounded-xl bg-cta px-4 py-3 font-bold text-cta-foreground"
        >
          Sign in
        </button>
      </form>
    </main>
  )
}
