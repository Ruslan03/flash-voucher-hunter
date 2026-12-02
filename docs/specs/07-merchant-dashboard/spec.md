# 07 — Merchant Dashboard

- **Mockup Reference**: `A6 Merchant Dashboard` (PDF Page 18, Desktop 1280px)
- **Target Role**: Merchant Manager / Staff (`U-3002 Hendra Gunawan`, `U-3001 Dewi Wahyuni`)
- **Suggested Route**: `/merchant/dashboard`
- **Related Requirements**: `MER-04`, `MER-05`, `PLT-01`, `PLT-06`, `ADD-07`

---

## 1. UI Design Reference

### Desktop — Merchant Campaign Performance Dashboard (A6)
![Desktop Merchant Dashboard](./desktop-merchant-dashboard.png)

---

## 2. Product Requirements (PRD)

### Objective
Enable merchant managers to monitor campaign performance at a glance: total allocation, claimed volume, real in-store redemptions, conversion rate, hourly redemption trends, claim-to-redemption funnel, and an overview of all merchant campaigns.

### Functional Requirements
1. **Merchant Console Shell**:
   - Reuses the Night Purple `MerchantSidebar` from A5 with `Dashboard` active (Deep Purple highlight + Flash Yellow text/icon).
   - Header: Title `Campaign performance`, subtitle `Lunch Rush – Pizza 50% · Senayan City · Today, 12:00–12:15 WIB`, right-side `• Terminal online` pill + notification bell.
2. **KPI Summary Row (4 Cards)**:
   - 4 equal-width rounded white cards (`grid-cols-1 sm:grid-cols-2 xl:grid-cols-4`):
     1. **Allocated vouchers**: `100`, subtext `Sold out in 4m 12s`, top-right purple voucher icon.
     2. **Total claimed**: `100`, subtext `100% of allocation` (Success Green), top-right users icon.
     3. **Total redeemed**: `64`, subtext `+9 in last hour` (Success Green), top-right check icon.
     4. **Redemption conversion**: `64%`, subtext `vs. 58% merchant average` (Success Green), top-right trend icon.
   - All KPI figures use bold `tabular-metrics`.
3. **Analytics Row (2 Cards — ~62% / 38% Split)**:
   - **Left Card — `Redemptions by hour`**:
     - Combo chart: Deep Purple vertical bars (`--chart-1` / `#3D1A8C`) showing hourly redemptions (`12:00` through `21:00`, e.g., `31, 14, 6, 3, 2, 3, 2, 2, 1`) overlaid with a smooth Hunt Orange cumulative line (`--chart-2` / `#FF8A1F`) labeled `64 total`.
     - Top-right legend: `■ Per hour` (Deep Purple) and `— Cumulative` (Hunt Orange).
   - **Right Card — `Claim-to-redemption funnel`**:
     - Horizontal progress bars showing conversion drop-off:
       - `Voucher page views` — `4,820` (light lilac bar, 100% width)
       - `Vouchers claimed` — `100` (medium purple bar)
       - `Vouchers redeemed` — `64` (Deep Purple bar)
     - Footer callout note: `36 claimed vouchers not yet redeemed · expire 23:59 WIB`.
4. **Campaign Overview Table**:
   - Card header: `Campaign overview`.
   - Columns: `CAMPAIGN`, `STATUS`, `CLAIMED / ALLOCATION`, `REDEEMED`, `CONVERSION`.
   - Example rows:
     - `Lunch Rush – Pizza 50%` | `Ended` (`Badge variant="expired"`) | `100 / 100` | `64` | `64%`
     - `Dinner Duo – Free Dessert` | `Scheduled` (`Badge variant="redeemed"`) | `0 / 80` | `—` | `—`
     - `Weekend Family Feast 30%` | `Live` (`Badge variant="active"`) | `112 / 200` | `58` | `52%`
   - Clicking a campaign row updates the KPIs, chart, and funnel to inspect that campaign.

### API Integration (Section 6.1 / 2.2)
- `GET /merchant/campaigns` — List merchant campaigns with allocation, claimed, redeemed counts, and status.
- `GET /merchant/campaigns/{id}/metrics` — Hourly redemption series and funnel metrics.

---

## 3. UI Slicing & Component Breakdown

| Section | Components / Primitives | Design Tokens & Styling |
| --- | --- | --- |
| KPI Cards | `MerchantKpiCard`, `Card` | `tabular-metrics text-3xl font-extrabold`, positive deltas in `text-success` |
| Hourly Chart | `RedemptionsByHourChart` | Bar fill `var(--chart-1)` (`#3D1A8C`), cumulative stroke `var(--chart-2)` (`#FF8A1F`) |
| Funnel Card | `ClaimFunnelCard` | 3 horizontal stacked bar rows with lilac/purple gradient steps |
| Campaign Table | `CampaignOverviewTable`, `Badge` | Status pills: `Live` (green), `Scheduled` (purple/lilac), `Ended` (gray) |

---

## 4. States & Edge Cases

- **Scheduled Campaign Selected (0 claimed)**: KPIs display `0` / `—`, chart displays empty state (`Campaign has not started yet`), funnel shows views only.
- **Responsive Tablet / Mobile**: Sidebar collapses to a top drawer/menu; KPI grid stacks 2×2; analytics cards stack vertically; campaign table scrolls horizontally.
- **Loading**: Skeleton blocks matching the 4 KPI cards, chart area, funnel bars, and table rows.

---

## 5. Acceptance Criteria

- [ ] Renders 4 KPI cards, `Redemptions by hour` bar + cumulative line chart, `Claim-to-redemption funnel`, and `Campaign overview` table inside the Night Purple Merchant Console layout.
- [ ] All numeric metrics, percentages, and table figures use `tabular-metrics`.
- [ ] Campaign statuses (`Live`, `Scheduled`, `Ended`) use the Page 11 pill badge palette.
- [ ] Selecting a campaign in the overview table updates the dashboard metrics cleanly.
