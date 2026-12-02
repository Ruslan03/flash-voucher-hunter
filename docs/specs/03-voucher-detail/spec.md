# 03 — Voucher Detail

- **Mockup References**: `A3 Voucher Detail` (PDF Page 15, Desktop 1280px) & `B2 Voucher Detail` (PDF Page 19, Mobile 390px)
- **Target Role**: Customer (Guest & Signed-in)
- **Suggested Route**: `/vouchers/[id]`
- **Related Requirements**: `CUS-03`, `CUS-04`, `CUS-05`, `CUS-06`, `PLT-01`, `PLT-03`, `PLT-05`, `ADD-02`, `ADD-08`

---

## 1. UI Design Reference

### Desktop — Voucher Detail (A3)
![Desktop Voucher Detail](./desktop-detail.png)

### Mobile — Voucher Detail (B2)
![Mobile Voucher Detail](./mobile-detail.png)

---

## 2. Product Requirements (PRD)

### Objective
Give customers complete clarity on discount value, minimum transaction, campaign schedule, voucher expiry, merchant info, and terms before they claim a voucher—paired with a high-urgency countdown, live remaining stock, and a prominent `Claim voucher` call to action.

### Functional Requirements
1. **Desktop 2-Column Layout (A3)**:
   - Breadcrumb: `Home / Pizza Palazzo / Lunch Rush – Pizza 50%`.
   - **Left Column (~65% width)**:
     - Large hero illustration banner with `50% OFF` Flash Yellow badge (top-left) and `• LIVE NOW` dark pill (top-right).
     - **Promotion details** card (2×2 metadata grid): `Discount value` (`50%`), `Minimum transaction` (`IDR 100,000`), `Campaign period` (`12:00 – 12:15 WIB`), `Voucher valid until` (`23:59 WIB today`).
     - **About the merchant** card (2×2 metadata grid): `Cuisine` (`Italian · Pizza`), `Opening hours` (`10:00 – 22:00 daily`), `Outlets` (`12 in Jakarta`), `Rating` (`4.7 · 2,100 reviews`).
     - **Terms & conditions** card: bulleted list with green check icons (`text-success`) detailing dine-in rules, min transaction before tax/service, same-day 23:59 WIB expiry, QR presentation before payment, and merchant verification.
   - **Right Sticky Claim Card (~35% width)**:
     - Top row: `• Campaign live` green pill badge (`Badge variant="active"`) on left; Favorite (`Heart`) and Share (`Share2`) icon buttons on right.
     - **Campaign closes in** live countdown: 3 Night Purple (`bg-brand-night`) tiles showing `00 HRS`, `12 MIN`, `48 SEC` in bold Flash Yellow (`text-brand-yellow tabular-metrics`).
     - **Remaining stock**: `63 vouchers left` (Hunt Orange bold count) + `of 100` (muted), gradient availability `Progress` bar, and live velocity note (`37 claimed in the last 3 minutes`).
     - **Quick summary box** (Cloud Gray `bg-muted/60` rounded card): Discount (`50%`), Min. transaction (`IDR 100,000`), Valid until (`23:59 WIB`).
     - Prominent full-width Flash Yellow CTA: `⚡ Claim voucher` (`Button variant="cta" size="lg"`).
     - Footer note: `Signed in as Rani W. · Claimed vouchers appear in My Vouchers`.
2. **Mobile Layout (B2 — 390px)**:
   - Edge-to-edge top hero artwork with floating circular back (`<`), share, and favorite buttons.
   - Rounded white sheet container overlapping the bottom of the artwork:
     - Top pills: `• Campaign live` (left) + `50% OFF` yellow badge (right).
     - Campaign title + merchant badge row (`PP`, `Pizza Palazzo`, `★ 4.7`).
     - Inline countdown card (`Campaign closes in 12:00 – 12:15 WIB` + `00 HRS / 12 MIN / 48 SEC` Night Purple tiles).
     - Remaining stock bar (`63 vouchers left` / `of 100`).
     - 2-column info tiles (`Min. transaction: IDR 100,000`, `Valid until: 23:59 WIB`).
     - `Terms & conditions` green-check list.
     - Compact merchant card (`PP Pizza Palazzo · Italian · Pizza · Open 10:00–22:00` + `View` link).
   - **Sticky Bottom Action Bar**: Left shows `Discount` / `50%` (Deep Purple bold); right shows prominent Flash Yellow `⚡ Claim voucher` button.

### API Integration (Section 6.1)
- `GET /campaigns/{id}` — Load campaign details, merchant info, schedule, and live remaining allocation.
- `POST /campaigns/{id}/claims` — Claim voucher (requires authenticated customer; idempotent against double-tap per Section 6.3).

---

## 3. UI Slicing & Component Breakdown

| Section | Components / Primitives | Design Tokens & Styling |
| --- | --- | --- |
| Countdown Timer | `CountdownTiles` | 3× `bg-brand-night text-brand-yellow rounded-xl tabular-metrics` |
| Stock Meter | `StockMeter`, `Progress` | `text-brand-orange font-extrabold`, `bg-promo-gradient` |
| Claim Card / Bar | `ClaimActionCard`, `MobileClaimBar`, `Button variant="cta"` | Sticky `top-6` on desktop; fixed bottom bar with safe-area padding on mobile |
| Terms List | `TermsChecklist` | `Check` icon in `text-success` (`#12A150`) |
| Merchant Info | `MerchantSummaryCard` | `Card`, `MERCHANT_BADGES` |

---

## 4. States & Edge Cases

- **Unauthenticated Guest**: Clicking `Claim voucher` prompts sign-in / redirects to login and returns to this campaign.
- **Claiming (In-Flight)**: Button shows spinner + `Claiming...` and disables double-click (`PLT-03` / duplicate request handling).
- **Already Claimed**: Replace CTA with `View in My Vouchers` (`Button variant="default"`) and green confirmation banner.
- **Upcoming Campaign**: Countdown reads `Campaign opens in`, CTA disabled (`Opens at 18:00 WIB`).
- **Sold Out / Campaign Ended**: `0 vouchers left`, muted badge `Sold out` / `Campaign ended`, disabled CTA.
- **Concurrency Conflict (409 / 410)**: Show inline error toast (`This campaign just sold out`) and refresh remaining stock to `0`.

---

## 5. Acceptance Criteria

- [ ] Desktop displays 2-column layout with sticky right claim panel; mobile displays full-bleed artwork, content sheet, and sticky bottom claim bar.
- [ ] Countdown tiles tick accurately in WIB using `tabular-metrics`.
- [ ] Terms, minimum transaction, campaign window, and voucher expiry (`23:59 WIB`) are clearly visible before claiming.
- [ ] Claim action prevents duplicate submissions and transitions cleanly to claimed state or My Vouchers.
