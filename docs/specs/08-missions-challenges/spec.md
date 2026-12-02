# 08 — Missions / Challenges

- **Mockup Reference**: `B6 Missions / Challenges` (PDF Page 21, Mobile 390px)
- **Target Role**: Customer (Signed-in)
- **Suggested Route**: `/missions`
- **Related Requirements**: `ADD-03`, `ADD-04`, `ADD-05`, `ADD-08`

---

## 1. UI Design Reference

### Mobile — Missions / Challenges (B6)
![Mobile Missions / Challenges](./mobile-missions.png)

---

## 2. Product Requirements (PRD)

### Objective
Deepen customer engagement and repeat store visits through gamified loyalty points, tier progression (`Gold Hunter` → `Platinum Hunter`), daily/weekly/themed missions with progress bars, and a personal referral banner.

### Functional Requirements
1. **Header & Loyalty Points Hero Card**:
   - Page title `Missions`.
   - Deep Purple → Night Purple gradient (`bg-hero-gradient`) rounded card (`rounded-2xl`):
     - Top row: `YOUR POINTS` (uppercase muted white label) + large bold Flash Yellow balance (`2,450`, `tabular-metrics`) on left; translucent pill badge `★ Gold Hunter` on right.
     - Level progress bar (`bg-promo-gradient` fill on translucent white track).
     - Footer note: `550 pts to Platinum Hunter`.
2. **Mission Category Tabs**:
   - Pill filter tabs: `Daily` (active Deep Purple fill), `Weekly`, `Challenges`.
3. **Mission List Cards**:
   - Vertical stack of white rounded cards (`rounded-xl shadow-card`), each containing:
     - Left square/rounded icon container:
       - Completed mission: solid Success Green (`bg-success text-white`) with check icon.
       - In-progress mission: Soft Lilac (`bg-secondary text-primary`) with contextual icon (QR scan, store, share).
     - Center content: mission title (bold), short description, horizontal progress bar (`Progress`), and tabular completion count (`1/1`, `1/2`, `2/3`, `0/1`).
     - Right reward pill: soft warm yellow/orange pill (`+20`, `+100`, `+150`, `+30` in bold Hunt Orange/amber).
   - Example missions from mockup:
     - `Claim a voucher today` — `Claim any live voucher` (`1/1`, completed, `+20`)
     - `Redeem 2 vouchers` — `Visit a merchant this week` (`1/2`, `+100`)
     - `Try 3 new merchants` — `Redeem at new places` (`2/3`, `+150`)
     - `Share a promotion` — `Send a deal to a friend` (`0/1`, `+30`)
4. **Referral Promo Banner**:
   - Full-width Flash Yellow → Hunt Orange gradient (`bg-promo-gradient`) rounded card (`rounded-2xl`):
     - Left gift icon inside soft translucent circle.
     - Center text: `Invite friends, earn 200 pts` (bold Night Purple) + `Code: RANI-HUNT26` (monospace/medium).
     - Right Deep Purple `Share` pill button (`Button variant="default" size="pill"`).
5. **Navigation Chrome**:
   - Mobile bottom navigation bar with `Missions` tab active (`Star` icon in Deep Purple + Flash Yellow indicator).
   - On desktop, center within a clean max-width container (`max-w-3xl`) under the standard `TopNavbar`.

### API Integration (Additional Features — Section 2.4)
- `GET /me/loyalty` — Return points balance, current tier, next tier threshold, and referral code.
- `GET /me/missions?type=daily|weekly|challenges` — Return mission list with current/target progress and reward points.

---

## 3. UI Slicing & Component Breakdown

| Section | Components / Primitives | Design Tokens & Styling |
| --- | --- | --- |
| Loyalty Card | `LoyaltyPointsCard`, `Progress` | `bg-hero-gradient text-white rounded-2xl`, balance in `text-brand-yellow tabular-metrics` |
| Category Pills | `MissionCategoryTabs` | Active `bg-primary text-primary-foreground rounded-full`; Inactive `bg-card border-border rounded-full` |
| Mission Card | `MissionItemCard`, `Card`, `Progress`, `Badge` | Completed icon `bg-success text-white`; Active icon `bg-secondary text-primary`; Reward `Badge variant="highlight"` |
| Referral Banner | `ReferralBanner`, `Button` | `bg-promo-gradient text-brand-night rounded-2xl`, `Button variant="default" size="pill"` |

---

## 4. States & Edge Cases

- **Completed vs. Claimable Reward**: Completed missions show green check icon and `1/1` full bar (optionally a `Claimed` state if rewards require manual claim).
- **Share Action**: Clicking `Share` on the referral banner triggers Web Share API if supported, falling back to copying `RANI-HUNT26` with a confirmation toast.
- **Desktop Adaptation**: Render the loyalty hero card and referral banner side-by-side or stacked cleanly in a `max-w-4xl` layout with a 2-column mission grid.

---

## 5. Acceptance Criteria

- [ ] Loyalty hero card displays current points in Flash Yellow, tier pill, and progress bar toward the next tier.
- [ ] `Daily`, `Weekly`, and `Challenges` tabs switch mission lists cleanly.
- [ ] Mission cards show icon state (green check when complete, lilac when in progress), progress bar, `tabular-metrics` ratio, and reward points pill.
- [ ] Referral banner uses the Flash Yellow → Hunt Orange gradient with referral code and working copy/share button.
