# Flash Voucher Hunter — UI Slicing Specifications

This directory contains page-by-page and feature-by-feature UI slicing specifications derived from **Chapter 04: Mockup Design Reference (Pages 11–21)** of [Flash_Voucher_Hunter_Participant_Brief 1.pdf](../Flash_Voucher_Hunter_Participant_Brief%201.pdf).

Each folder represents one page/feature and contains:
- `spec.md` — Product Requirements (PRD), API mapping, responsive layout breakdown, component/token mapping, edge cases, and acceptance criteria.
- Extracted PNG screenshots of the corresponding desktop (`A1`–`A6`) and/or mobile (`B1`–`B6`) UI mockups.

## Spec Inventory

| # | Folder | Page / Feature | Mockups Covered | PDF Pages | Target Role | Suggested Route |
| --- | --- | --- | --- | --- | --- | --- |
| 01 | [01-home-discovery](./01-home-discovery/spec.md) | Home / Discovery | A1 (Desktop Top & Scrolled), B1 (Mobile) | 12, 13, 19 | Customer | `/` |
| 02 | [02-voucher-discovery](./02-voucher-discovery/spec.md) | Voucher Discovery | A2 (Desktop) | 14 | Customer | `/discover` |
| 03 | [03-voucher-detail](./03-voucher-detail/spec.md) | Voucher Detail | A3 (Desktop), B2 (Mobile) | 15, 19 | Customer | `/vouchers/[id]` |
| 04 | [04-my-vouchers](./04-my-vouchers/spec.md) | My Vouchers | A4 (Desktop), B3 (Mobile) | 16, 20 | Customer | `/my-vouchers` |
| 05 | [05-qr-voucher-presentation](./05-qr-voucher-presentation/spec.md) | QR Voucher Presentation | B4 (Mobile), A4 QR Panel (Desktop) | 16, 20 | Customer | `/my-vouchers/[id]/qr` |
| 06 | [06-merchant-redemption](./06-merchant-redemption/spec.md) | Merchant Redemption | A5 (Desktop), B5 (Mobile) | 17, 21 | Merchant Cashier | `/merchant/redeem` |
| 07 | [07-merchant-dashboard](./07-merchant-dashboard/spec.md) | Merchant Dashboard | A6 (Desktop) | 18 | Merchant Manager | `/merchant/dashboard` |
| 08 | [08-missions-challenges](./08-missions-challenges/spec.md) | Missions / Challenges | B6 (Mobile) | 21 | Customer | `/missions` |

## Shared Design System Foundation

All specs share the configured design system tokens and UI primitives:
- **Theme Tokens & Utilities**: `app/globals.css` (`#3D1A8C` Deep Purple, `#2A0F66` Night Purple, `#FFC21A` Flash Yellow, `#FF8A1F` Hunt Orange, `#EDE7FA` Soft Lilac, `#F5F4F9` Cloud Gray, `#12A150` Success, `.bg-hero-gradient`, `.bg-promo-gradient`, `.tabular-metrics`)
- **Typography**: `app/layout.tsx` (`Plus Jakarta Sans` + `Geist Mono`)
- **Core UI Primitives**: `components/ui/button.tsx`, `components/ui/badge.tsx`, `components/ui/card.tsx`, `components/ui/progress.tsx`
- **Shared Token Metadata**: `lib/design-tokens.ts`
