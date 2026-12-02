# 04 — My Vouchers

- **Mockup References**: `A4 My Vouchers` (PDF Page 16, Desktop 1280px) & `B3 My Vouchers` (PDF Page 20, Mobile 390px)
- **Target Role**: Customer (Signed-in)
- **Suggested Route**: `/my-vouchers`
- **Related Requirements**: `CUS-07`, `CUS-08`, `CUS-09`, `PLT-02`

---

## 1. UI Design Reference

### Desktop — My Vouchers (A4)
![Desktop My Vouchers](./desktop-my-vouchers.png)

### Mobile — My Vouchers (B3)
![Mobile My Vouchers](./mobile-my-vouchers.png)

---

## 2. Product Requirements (PRD)

### Objective
Provide customers with a personal voucher wallet to track every voucher they have claimed, filter by lifecycle status (`Active`, `Redeemed`, `Expired`), monitor expiry timestamps, and open a voucher's QR code for in-store redemption.

### Functional Requirements
1. **Header & Status Tabs**:
   - Title `My Vouchers` with subtitle `Track the status of every voucher you've claimed` (desktop) / `Show your QR at the cashier to redeem` (mobile).
   - Segmented pill tabs with live counts (`tabular-metrics`):
     - `Active 3` (active tab uses Deep Purple `bg-primary text-primary-foreground`)
     - `Redeemed 5`
     - `Expired 2`
2. **Desktop Split-View Layout (A4)**:
   - **Left Column (~58% width)**: Vertical list of claimed voucher cards.
     - Active vouchers appear at the top; selected card has a `2px` Deep Purple border (`border-primary ring-2 ring-primary/15`).
     - Each row displays: square rounded campaign thumbnail, merchant initial badge + name, campaign title, expiry/redemption timestamp (`Expires today 23:59 WIB`, `Redeemed 14 Nov, 12:41`, `Expired 09 Nov, 23:59`), and right-aligned pill status badge (`ACTIVE` green, `REDEEMED` purple, `EXPIRED` gray).
     - Optional `Recently completed` sub-header separating redeemed/expired items when viewing combined/overview state.
   - **Right Column (~42% width)**: Sticky selected voucher QR preview panel (see [05 — QR Voucher Presentation](../05-qr-voucher-presentation/spec.md)).
     - Deep Purple header band with merchant badge, campaign title, and `ACTIVE` badge.
     - Large high-contrast QR code, readable monospace code (`PZ-LR50-8F3K-2Q9X`), instruction `Show this QR code to the cashier before payment`, and summary rows (`Expires`, `Discount`, `Min. transaction`, `Claimed`).
3. **Mobile Ticket-Card Layout (B3 — 390px)**:
   - Full-width segmented status bar (`Active 3 | Redeemed 5 | Expired 2`).
   - Ticket-style white cards with a dashed horizontal divider separating:
     - Top half: campaign thumbnail, merchant badge + name, campaign title, `ACTIVE` pill badge.
     - Bottom half: `Expires` + orange/bold expiry text (`Today 23:59 WIB`) on left; Deep Purple `Show QR` button with QR icon on right (navigates to `/my-vouchers/[id]/qr` or opens full-screen QR modal).
   - Bottom navigation bar with `Vouchers` tab active (Deep Purple icon + Flash Yellow indicator bar).

### API Integration (Section 6.1)
- `GET /me/vouchers?status=active|redeemed|expired` — Fetch authenticated customer's claimed vouchers with status, code, and expiry.

---

## 3. UI Slicing & Component Breakdown

| Section | Components / Primitives | Design Tokens & Styling |
| --- | --- | --- |
| Status Tabs | `VoucherStatusTabs` | Pill container; active tab `bg-primary text-primary-foreground rounded-full` |
| Desktop Voucher Row | `VoucherWalletItem`, `Card`, `Badge` | Selected: `border-2 border-primary`; Status: `Badge variant="active" \| "redeemed" \| "expired"` |
| Mobile Ticket Card | `VoucherTicketCard`, `Button` | `border-t border-dashed border-border` divider; `Button variant="default"` for `Show QR` |
| Desktop QR Preview | `VoucherQrPanel` | Deep Purple header (`bg-brand-purple text-white`), white QR body, `font-mono` code |

---

## 4. States & Edge Cases

- **Empty Tab**: E.g. no active vouchers → show friendly message (`No active vouchers yet`) with `Discover flash deals` CTA button linking to `/discover`.
- **Redeemed / Expired Selection (Desktop)**: Right panel dims the QR code with a `REDEEMED` or `EXPIRED` overlay stamp so cashiers/customers clearly see it cannot be scanned.
- **Real-time Status Update**: After a cashier redeems the voucher, refreshing or polling moves it from `Active` to `Redeemed` and updates tab counts.

---

## 5. Acceptance Criteria

- [ ] Segmented tabs accurately filter vouchers by `Active`, `Redeemed`, and `Expired` with live counts.
- [ ] Desktop uses master-detail split layout where clicking any voucher updates the right QR panel immediately.
- [ ] Mobile renders ticket-style cards with dashed divider and `Show QR` button opening full-screen QR presentation.
- [ ] Status badges strictly match Page 11 status colours (green = active, purple = redeemed, gray = expired).
