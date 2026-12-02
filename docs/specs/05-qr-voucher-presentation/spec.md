# 05 — QR Voucher Presentation

- **Mockup References**: `B4 QR Voucher Presentation` (PDF Page 20, Mobile 390px) & `A4 Selected QR Panel` (PDF Page 16, Desktop right column)
- **Target Role**: Customer (Signed-in, in-store at cashier)
- **Suggested Route**: `/my-vouchers/[id]/qr` (or full-screen modal from My Vouchers)
- **Related Requirements**: `CUS-08`, `CUS-09`, `PLT-02`

---

## 1. UI Design Reference

### Mobile — Full-Screen QR Voucher Presentation (B4)
![Mobile QR Voucher Presentation](./mobile-qr-presentation.png)

### Desktop — Inline QR Presentation Panel (A4 Right Panel)
![Desktop QR Panel](./desktop-qr-panel.png)

---

## 2. Product Requirements (PRD)

### Objective
Deliver a distraction-free, high-contrast QR presentation screen designed to be scanned reliably in seconds at a busy merchant counter, with a clearly legible fallback alphanumeric voucher code for manual entry.

### Functional Requirements
1. **High-Contrast Dark Purple Backdrop (Mobile B4)**:
   - Full-viewport Deep Purple → Night Purple gradient (`bg-hero-gradient`) to maximize contrast around the white QR ticket card.
   - Top bar: circular translucent back button (`<`) and centered title `Voucher QR`.
2. **White QR Ticket Card**:
   - Header row: merchant initial badge (`PP`) + `Pizza Palazzo` on left; `ACTIVE` green pill badge on right.
   - Campaign title (`Lunch Rush – Pizza 50%`) in bold Night Purple/foreground.
   - Centered high-contrast QR code (dark purple `#2A0F66` or black modules on pure white `#FFFFFF` with generous quiet zone inside a dashed/subtle border box).
   - Readable monospace voucher code below QR: `PZ-LR50-8F3K-2Q9X` (large, wide tracking, tap-to-copy support).
   - Dashed divider separating 3 metadata columns:
     - `Expires`: `Today 23:59 WIB` (Hunt Orange bold)
     - `Discount`: `50%` (bold)
     - `Min. transaction`: `IDR 100,000` (bold)
3. **Cashier Instruction & Primary Exit**:
   - Centered helper note below the card: `ⓘ Show this QR to the cashier before payment` in soft white/lilac.
   - Sticky bottom full-width Flash Yellow `Done` button (`Button variant="cta" size="lg"`) returning to `My Vouchers`.

### API Integration (Section 6.1)
- `GET /me/vouchers` (or `GET /me/vouchers/{id}`) — Retrieve voucher code, status, campaign discount, minimum transaction, and expiry timestamp.

---

## 3. UI Slicing & Component Breakdown

| Section | Components / Primitives | Design Tokens & Styling |
| --- | --- | --- |
| Full-Screen Container | `QrPresentationView` | `min-h-svh bg-hero-gradient text-white` |
| QR Card | `QrTicketCard`, `Card`, `Badge variant="active"` | Pure white `bg-white text-[#1A1033] rounded-2xl shadow-elevated` (force light surface even in dark mode for scanner readability) |
| QR Renderer | `VoucherQrCode` | Pure `#FFFFFF` quiet zone (`p-4`), high contrast `#2A0F66` / `#000000` QR modules |
| Readable Code | `VoucherCodeCopy` | `font-mono text-lg font-bold tracking-widest` + optional copy-to-clipboard toast |
| Done CTA | `Button variant="cta" size="lg"` | Full-width Flash Yellow `#FFC21A` button |

---

## 4. States & Edge Cases

- **Dark Mode Safety**: Even when the app is in `.dark` mode, the QR code card **must keep a pure white background** so optical scanners can read the QR reliably.
- **Invalid / Redeemed / Expired**: Display clear status badge (`REDEEMED` or `EXPIRED`), dim the QR code, and explain why it can no longer be used.
- **Tap-to-Copy Code**: Allow customer or cashier to copy `PZ-LR50-8F3K-2Q9X` with immediate visual feedback.

---

## 5. Acceptance Criteria

- [ ] QR code renders at high contrast on a pure white surface with adequate quiet zone on both light and dark themes.
- [ ] Monospace voucher code (`PZ-LR50-8F3K-2Q9X`) is clearly readable and matches the QR payload.
- [ ] Expiry time, discount value, and minimum transaction are displayed beneath the dashed divider.
- [ ] Mobile view matches B4 full-screen dark purple presentation with sticky yellow `Done` button.
