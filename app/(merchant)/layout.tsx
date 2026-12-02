import { MerchantConsoleShell } from "@/features/merchant-redemption"

export default function MerchantGroupLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <MerchantConsoleShell>{children}</MerchantConsoleShell>
}
