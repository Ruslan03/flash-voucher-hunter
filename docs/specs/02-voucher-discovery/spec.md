# 02 — Voucher Discovery

- **Mockup Reference**: `A2 Voucher Discovery` (PDF Page 14, Desktop 1280px)
- **Target Role**: Customer (Guest & Signed-in)
- **Suggested Route**: `/discover`
- **Related Requirements**: `CUS-01`, `CUS-02`, `CUS-06`

---

## 1. UI Design Reference

### Desktop — Voucher Discovery (A2)
![Desktop Voucher Discovery](./desktop-discovery.png)

---

## 2. Product Requirements (PRD)

### Objective
Enable customers to search, filter, and sort all available flash voucher campaigns by keyword, category, merchant, location/distance, and live availability so they can quickly find relevant deals.

### Functional Requirements
1. **Header & Breadcrumb**:
   - Breadcrumb trail: `Home / Discover vouchers`.
   - Page title `Discover vouchers` with dynamic result counter (`128 vouchers match your filters`).
   - Right-side controls: search input (`Search vouchers, merchants, dishes...`) and sort dropdown (`Sort: Ending soon ▾`, options: Ending soon, Highest discount, Most available, Starting soon).
2. **Active Filter Chips**:
   - Removable Soft Lilac (`bg-secondary text-secondary-foreground`) pill chips showing currently applied filters (e.g., `Food & Drink ×`, `Pizza Palazzo ×`, `Within 5 km ×`, `Live now ×`).
   - Clicking `×` removes that single filter and updates results immediately.
3. **Left Sidebar Filters (Desktop) / Filter Drawer (Mobile)**:
   - Card container with header `Filters` and `Reset` link button in Deep Purple.
   - **CATEGORY** checklist with counts: `Food & Drink (48)`, `Coffee & Tea (26)`, `Fashion (19)`, `Beauty (14)`, `Lifestyle (21)`.
   - **MERCHANT** checklist with counts: `Pizza Palazzo (3)`, `Kopi Senja (5)`, `Burger Barn (2)`, `Green Bowl (2)`, plus `Show 24 more` expandable link.
   - **LOCATION**: location input/selector (`Jakarta Selatan` with pin icon) + distance checkboxes (`Within 5 km (61)`, `Within 10 km (94)`).
4. **Voucher Results Grid**:
   - 3-column grid on desktop (`1-column` or `2-column` on tablet/mobile) reusing the `VoucherDealCard` component from Home / Discovery.
   - Each card links to `/vouchers/[id]` (Voucher Detail).

### API Integration (Section 6.1)
- `GET /campaigns?q=&category=&merchant=&location=&radius=&status=&sort=`

---

## 3. UI Slicing & Component Breakdown

| Section | Components / Primitives | Design Tokens & Styling |
| --- | --- | --- |
| Page Header | `Breadcrumb`, `SearchInput`, `SortSelect` | `bg-card border-border rounded-xl` |
| Active Filter Bar | `ActiveFilterChips`, `Badge variant="soft"` | `bg-brand-lilac text-brand-purple rounded-full` |
| Filter Sidebar | `DiscoveryFilterPanel`, `Card`, `Checkbox` | `w-64 shrink-0`, checked state uses `bg-primary text-primary-foreground` |
| Results Grid | `VoucherDealCard` (3-col desktop grid) | `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5` |

---

## 4. States & Edge Cases

- **No Matching Vouchers**: Show empty state card with illustration/icon and `Reset all filters` button.
- **Loading Results**: 6 skeleton cards in the results grid while keeping the filter sidebar interactive.
- **URL Sync**: Persist active filters (`q`, `category`, `merchant`, `location`, `sort`) in URL search params so links are shareable and back-navigation preserves state.
- **Mobile Responsiveness**: Collapse left filter sidebar into a slide-over sheet/drawer triggered by a `Filters` button with active count badge.

---

## 5. Acceptance Criteria

- [ ] Desktop displays 2-column layout: 260px filter sidebar on the left and 3-column voucher card grid on the right.
- [ ] Active filter chips accurately reflect sidebar selections and can be dismissed individually or cleared via `Reset`.
- [ ] Result count updates dynamically with `tabular-metrics`.
- [ ] Mobile collapses filters into an accessible drawer/sheet without horizontal overflow.
