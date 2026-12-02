# 01 — Home / Discovery

- **Mockup References**: `A1 Home / Discovery` (PDF Pages 12–13, Desktop 1280px) & `B1 Home / Discovery` (PDF Page 19, Mobile 390px)
- **Target Role**: Customer (Guest & Signed-in)
- **Suggested Route**: `/`
- **Related Requirements**: `CUS-01`, `CUS-02`, `CUS-03`, `CUS-06`, `ADD-01`, `ADD-02`, `ADD-06`

---

## 1. UI Design Reference

### Desktop — Hero, Search & Flash Deals (A1 Top)
![Desktop Hero & Flash Deals](./desktop-hero.png)

### Desktop — Popular Merchants & Recommendations (A1 Scrolled)
![Desktop Popular Merchants & Recommendations](./desktop-scrolled.png)

### Mobile — Home / Discovery (B1)
![Mobile Home / Discovery](./mobile-home.png)

---

## 2. Product Requirements (PRD)

### Objective
Serve as the primary customer landing page that turns promotion discovery into immediate voucher claims. Customers must immediately see live flash drops, search by keyword/location, filter by category, monitor remaining voucher counts and closing times, browse popular merchants, and discover personalized recommendations.

### Functional Requirements
1. **Top Navigation Bar (Desktop)**:
   - Brand logo (`FlashVoucherHunter` with lightning icon in Flash Yellow `#FFC21A` inside Deep Purple `#3D1A8C` badge).
   - Primary links: `Discover` (active with yellow underline), `Flash Deals`, `Merchants`, `My Vouchers`.
   - Inline global search input (`Search vouchers or merchants`), location selector pill (`Jakarta ▾`), notification bell with unread indicator dot, and user avatar pill (`RW` in Flash Yellow).
2. **Promotional Hero Banner**:
   - Full-width Deep Purple → Night Purple gradient (`bg-hero-gradient`).
   - Left column: live drop pill (`⚡ 3 FLASH DROPS LIVE TODAY`), bold headline (`Hunt the deal.` in white, `Claim it before it's gone.` in Flash Yellow), subtitle, unified search bar (`Search pizza, coffee...` + location dropdown `Jakarta Selatan ▾` + Flash Yellow `Find vouchers` CTA), and trust stats (`1,240 claimed today`, `86 merchants`, `4.8 avg. rating`).
   - Right column: featured live campaign card (e.g., *Pizza Palazzo — Lunch Rush – Pizza 50%*) with illustration, `50% OFF` yellow badge, `• LIVE` dark pill, tabular countdown (`Ends in 00:12:48` in Hunt Orange), availability progress bar (`63 of 100 left`), and `Claim voucher` yellow CTA button.
3. **Category Filter Bar**:
   - Horizontally scrollable pill chips: `All` (active Deep Purple fill), `Food & Drink`, `Coffee & Tea`, `Fashion`, `Beauty`, `Lifestyle`, `Groceries`, `Entertainment`.
   - Right-aligned `Filters` button (links/opens full Voucher Discovery filters).
4. **Flash Deals Ending Soon**:
   - Section header `Flash deals ending soon` with `🔥 HOT` highlight badge and `See all deals →` link.
   - 4-column responsive grid on desktop (`2-column` horizontal scroll/grid on mobile) of Flash Deal cards.
   - Each card includes: illustration banner with top-left discount badge (`50% OFF`, `B1G1`, `25% OFF`, `FREE DRINK`) and top-right status pill (`• LIVE` or `• UPCOMING`), merchant initial badge + name, campaign title, minimum transaction (`Min. transaction IDR 100,000`), availability progress bar (`bg-promo-gradient`), tabular remaining count (`63 of 100 left`), and closing/start time (`Ends 12:15 WIB` / `Starts 18:00 WIB`).
5. **Popular Merchants**:
   - Section header `Popular merchants` with subtitle `Trusted by 12,000+ hunters this month` and `View all merchants →` link.
   - 6-column desktop tile grid (horizontal circular row on mobile): circular coloured merchant initial badge (`PP`, `KS`, `SH`, `US`, `GL`, `GB`), merchant name, category subtitle, and Soft Lilac pill (`3 active offers`).
6. **Recommended Vouchers For You**:
   - Section header with subtitle `Based on your recent claims and favorite merchants` and carousel prev/next arrow buttons (`<` `>`).
   - 4-column card row supporting both `LIVE` and `UPCOMING` campaign states.
7. **Flash Drop Alerts Banner**:
   - Full-width Flash Yellow → Hunt Orange gradient (`bg-promo-gradient`) rounded banner: `Never miss a flash drop`, description text, and Deep Purple `Enable alerts` button.
8. **Mobile Layout Adaptations (B1 — 390px)**:
   - Compact top bar: `Deliver savings to` + `Jakarta Selatan ▾` on left, notification bell + `RW` avatar on right.
   - Full-width search bar with inline filter icon button.
   - Compact category chips (`All`, `Food`, `Coffee`, `Fashion`, `Beauty`).
   - Compact dark purple featured banner (`⚡ LIVE · 12:00–12:15`, `Lunch Rush Pizza 50%`, `Claim now · 63 left` yellow pill, food illustration on right).
   - 2-card horizontal `Flash deals` strip, circular `Popular merchants` row, and sticky bottom navigation bar (`Home`, `Discover`, `Vouchers`, `Missions`, `Profile`).

### API Integration (Section 6.1)
- `GET /campaigns?q=&category=&location=` — Fetch live, ending-soon, upcoming, and recommended campaigns.
- `POST /campaigns/{id}/claims` — Trigger claim from featured hero CTA (or navigate to Voucher Detail).

---

## 3. UI Slicing & Component Breakdown

| Section | Components / Primitives | Design Tokens & Styling |
| --- | --- | --- |
| Navbar / Mobile Bottom Bar | `TopNavbar`, `MobileBottomNav`, `LocationPicker` | `bg-card`, `border-border`, active tab indicator `bg-brand-yellow` / `text-primary` |
| Hero Banner | `HeroBanner`, `HeroSearchBar`, `FeaturedCampaignCard` | `bg-hero-gradient`, `rounded-xl`, `Button variant="cta"`, `tabular-metrics` |
| Category Strip | `CategoryPills` | Active: `bg-primary text-primary-foreground rounded-full`; Inactive: `bg-card border-border rounded-full` |
| Deal Card | `VoucherDealCard`, `Card`, `Badge`, `Progress` | `rounded-xl shadow-card hover:shadow-card-hover`, `Badge variant="discount" \| "live" \| "upcoming"`, `Progress` |
| Merchant Tile | `MerchantTile`, `MerchantAvatar` | `MERCHANT_BADGES` colours from `lib/design-tokens.ts`, `Badge variant="soft"` |
| Alerts Banner | `FlashAlertsBanner`, `Button` | `bg-promo-gradient rounded-2xl`, `Button variant="default"` |

---

## 4. States & Edge Cases

- **Loading**: Skeleton cards matching 4-column deal grid, 6-column merchant tiles, and hero featured card.
- **Empty Category / Search**: Friendly empty state with "Clear filters" action.
- **Live vs. Upcoming**: `LIVE` shows green dot + `Ends HH:MM WIB`; `UPCOMING` shows yellow dot on purple pill + `Starts HH:MM WIB` and disables instant claim.
- **Sold Out (`0 left`)**: Progress bar at 0%, muted card footer label `Sold out`, disabled CTA.
- **Countdown**: Must update smoothly every second using `tabular-metrics` (`font-variant-numeric: tabular-nums`) to prevent layout jitter.

---

## 5. Acceptance Criteria

- [ ] Desktop (1280px) renders navbar, hero with featured card, category bar, 4-col Flash Deals, 6-col Popular Merchants, 4-col Recommendations, and Alerts Banner.
- [ ] Mobile (390px) renders compact header, search bar, category chips, featured card, horizontal deal strip, merchant row, and 5-item bottom navigation bar.
- [ ] Search input and category chips filter or route cleanly to `/discover`.
- [ ] All counts, prices (`IDR 100,000`), and countdowns (`00:12:48`) use `tabular-metrics`.
- [ ] Cards use `16–20px` border radius and subtle elevation shadow (`shadow-card`).
