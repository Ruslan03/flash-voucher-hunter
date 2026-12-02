# 06 — Merchant Redemption

- **Mockup References**: `A5 Merchant Redemption` (PDF Page 17, Desktop 1280px) & `B5 Merchant Redemption` (PDF Page 21, Mobile 390px)
- **Target Role**: Merchant Staff / Cashier (`U-3001 Dewi Wahyuni`)
- **Suggested Route**: `/merchant/redeem`
- **Related Requirements**: `MER-01`, `MER-02`, `MER-03`, `MER-05`, `PLT-02`, `PLT-04`, `PLT-06`, `PLT-07`

---

## 1. UI Design Reference

### Desktop — Merchant Redemption Console (A5)
![Desktop Merchant Redemption](./desktop-merchant-redemption.png)

### Mobile — Merchant Redemption Scanner (B5)
![Mobile Merchant Redemption](./mobile-merchant-redemption.png)

---

## 2. Product Requirements (PRD)

### Objective
Give busy merchant cashiers a fast, dependable counter tool to scan a customer's QR code (or type a voucher code manually), verify validity in real time, enter the customer's bill amount, confirm single-use redemption, and audit today's redemption history.

### Functional Requirements
1. **Merchant Console Sidebar (Desktop A5)**:
   - Full-height Night Purple (`bg-sidebar` / `#2A0F66`) navigation rail (`w-64`).
   - Top brand logo (`FlashVoucherHunter`) + outlet context card (`MERCHANT CONSOLE` / `Pizza Palazzo` / `Senayan City outlet`).
   - Navigation items: `Redeem voucher` (active with Deep Purple pill background & Flash Yellow text/icon), `Redemption history`, `Dashboard`, `Campaigns`, `Outlets`, `Settings`.
   - Bottom cashier profile badge: Flash Yellow circular initials (`DW`), `Dewi W.`, `Cashier`.
2. **Header Bar (Desktop A5)**:
   - Title `Redeem voucher` + subtitle `Scan the customer's QR code or enter the voucher code manually`.
   - Right-side terminal status pill (`• Terminal online` in green `Badge variant="active"`) + notification bell icon.
3. **2-Column Redemption Workspace (Desktop A5)**:
   - **Left Card — `1 · Scan or enter code`**:
     - Dark rounded camera/QR viewfinder box (`#1A0B3B`) with Flash Yellow frame outline, Hunt Orange scan laser line, and helper text `Point the camera at the voucher QR code`.
     - Manual voucher code input row: monospace text input (`PZ-LR50-8F3K-2Q9X`) + Deep Purple `Validate` button (`Button variant="default"`).
   - **Right Card — Validation Result & Confirmation**:
     - Valid state uses a green border (`border-success`) and soft green header banner (`bg-success-subtle`) with green check circle, `Voucher is valid`, and timestamp `Verified 12:41:03 WIB · Not previously redeemed`.
     - Details 2-column grid: `Campaign` (`Lunch Rush – Pizza 50%`), `Customer` (`Rani W.`), `Discount` (`50%`), `Min. transaction` (`IDR 100,000`), `Expires` (`Today 23:59 WIB`), and editable **`Bill amount (before discount)`** numeric input (`IDR 128,000`).
     - Action row: wide Success Green `✓ Confirm redemption` button (`Button variant="success"`) + `Cancel` outline button.
4. **Redemption History Table (`Redemption history · Today`)**:
   - Card below the workspace with header `Redemption history · Today` and `View all →` link.
   - Columns: `TIME` (`tabular-metrics`), `VOUCHER` (masked monospace e.g. `PZ-LR50-••••-2Q9X`), `CUSTOMER`, `BILL AMOUNT` (`IDR 128,000` or `—`), and `RESULT` pill badge:
     - `REDEEMED` (`Badge variant="redeemed"`, purple on Soft Lilac)
     - `ALREADY USED` (`Badge variant="rejected"`, red on soft red)
     - `BELOW MIN.` (`Badge variant="rejected"`, red on soft red)
5. **Mobile Scanner Layout (B5 — 390px)**:
   - Full-bleed dark Night Purple top camera viewfinder with back button, centered title `Redeem voucher` + `Pizza Palazzo · Senayan City`, yellow corner brackets, orange scan line, and `Align the customer's QR code within the frame`.
   - Bottom white draggable/anchored sheet with grab handle:
     - Green `Voucher is valid` banner (`Verified 12:41:03 WIB · Not previously redeemed`).
     - Compact details (`Campaign`, `Customer`, `Discount`, `Min. transaction`, `Expires`).
     - Highlighted `Bill amount (before discount)` input with Deep Purple focus border (`IDR 128,000`).
     - Full-width Success Green `✓ Confirm redemption` CTA.
     - Bottom utility links: `Enter code manually` (Deep Purple, left) and `History` (muted, right).

### API Integration (Section 6.1)
- `POST /merchant/vouchers/validate` — Validate scanned/typed code and return voucher details or rejection reason.
- `POST /merchant/vouchers/{id}/redeem` — Record redemption with `{ outletId, billAmount }` (enforces single-use `PLT-04` and minimum transaction check).

---

## 3. UI Slicing & Component Breakdown

| Section | Components / Primitives | Design Tokens & Styling |
| --- | --- | --- |
| Console Shell | `MerchantSidebar`, `TerminalStatusBadge` | `bg-sidebar text-sidebar-foreground`, active `bg-sidebar-accent text-sidebar-accent-foreground` |
| Scanner Panel | `QrScannerViewport`, `ManualCodeForm` | Dark viewport `#1A0B3B`, Flash Yellow `#FFC21A` frame, Hunt Orange `#FF8A1F` scan bar |
| Validation Panel | `VoucherValidationCard`, `BillAmountInput`, `Button variant="success"` | Valid: `border-success` + `bg-success-subtle`; Invalid: `border-destructive` + `bg-status-rejected-bg` |
| History Table | `RedemptionHistoryTable`, `Badge` | `tabular-metrics`, `font-mono` masked codes, `Badge variant="redeemed" \| "rejected"` |

---

## 4. States & Edge Cases

- **Idle / Ready**: Right panel shows neutral placeholder (`Scan a QR code or enter a voucher code to validate`).
- **Invalid / Rejected States**:
  - `ALREADY USED` — Red banner showing original redemption timestamp and outlet.
  - `EXPIRED` — Red/gray banner showing expiry time.
  - `WRONG MERCHANT` — Red banner stating voucher belongs to another merchant.
  - `BELOW MIN.` — Inline validation warning when `billAmount < campaign.minTransaction`, disabling `Confirm redemption` (or logging failed attempt per `MER-03`).
- **Camera Permission Denied**: Gracefully fall back to the manual code input with clear hint text.
- **Role Protection (`PLT-06`)**: Non-merchant users attempting to access `/merchant/redeem` are redirected or shown `403 Unauthorized`.

---

## 5. Acceptance Criteria

- [ ] Desktop displays Night Purple merchant sidebar, 2-column scanner + validation workspace, and today's redemption history table.
- [ ] Mobile displays full-width dark camera scanner top half with bottom validation sheet, bill amount input, and `Confirm redemption` CTA.
- [ ] Both valid (`REDEEMED`) and rejected (`ALREADY USED`, `BELOW MIN.`, `EXPIRED`) states render with Page 11 semantic colours.
- [ ] Confirming redemption updates the history table immediately and prevents duplicate redemption.
