# Voucher Detail — integration

## Architecture

Presentation → controller → infrastructure API client → backend.

- `components/voucher-detail-container.tsx`: loading, feedback and page wiring.
- `components/voucher-detail-page.tsx`: responsive sections and callbacks.
- `controllers/use-voucher-detail-controller.ts`: campaign loading, server-based
  countdown, claim intent, retry state and stock refresh.
- `controllers/to-voucher-detail.ts`: API model to presentation fields.
- `infrastructure/campaign-api.ts`: GET detail and POST claim, cookie credentials,
  timeout, envelope validation and error mapping.
- `types/`: API result models and presentation types.

All feature paths are relative to `features/voucher-detail/`. No repository,
use-case, domain or composition layer is needed. The old preview hook and local
page fixture were removed. Shared UI atoms and decorative artwork are reused.

## Run the positive flow

1. Run `npm install` and `npm run dev`.
2. Open `/demo-login?returnTo=/vouchers/C-1001` and choose a customer.
3. On `/vouchers/C-1001`, inspect the promotion and click Claim voucher.
4. The result retains the issued voucher ID and refreshes stock through GET.
5. Repeating the POST with the same Idempotency-Key returns CLAIM_REPLAYED;
   stock is not decremented again.

Anonymous visitors can read detail; claiming returns UNAUTHENTICATED and a sign-in
link. Demo login is separate mock tooling, not a backend authentication contract.

## Environment

Copy `.env.example` to `.env.local` when configuration is needed.

- `NEXT_PUBLIC_API_BASE_URL=` uses local `/api/v1` routes.
- Set it to the real BE origin, e.g. `https://api.example.com`, without `/api/v1`.
  Restart dev or rebuild after changing a NEXT_PUBLIC value.
- The backend must support credentialed CORS and trust the frontend Origin when
  hosted separately. Its login/session integration remains a separate task.
- Mock routes and demo login are disabled when a BE origin is configured.
- Mock routes are disabled in production unless `ENABLE_MOCK_API=true` explicitly.

## Mock scope

`app/api/v1/campaigns/[id]` and its `/claims` route follow the supplied envelopes.
`app/api/mock/session` is a local-only helper issuing an HttpOnly demo cookie.
State is shared in process memory and resets when the server restarts. It is not
persistent or safe as a production, distributed inventory service. Old discovery
mock routes remain separate; synchronizing those and integrating My Vouchers are
outside this feature's two-endpoint scope.

Live mock campaigns start relative to first server access so the demo remains
usable. Upcoming campaigns use a future window; expiration is a relative demo
value. Campaign C-1001 has a mock limit of one per customer; C-1002 has no limit.
These are fixture settings, not finalized business decisions. No QR or secret
code is fabricated from a claim response. Missing merchant ratings and opening
hours are not replaced with fabricated data.

## Verification evidence

- Red: 3 API success tests failed against the unimplemented adapter.
- Green: detail, CLAIM_CREATED and CLAIM_REPLAYED mapping passed.
- Red: controller/mock tests failed for absent loading, claim and stock behavior.
- Green: positive controller, presentation and mock flows passed.
- Refactor: simplified to controller → infrastructure at the user's request;
  the existing 7 behavior tests stayed green.
- Before verification was narrowed to positive delivery, 49 tests passed across
  5 files, including already-written negative cases. Typecheck and scoped lint
  passed. These checks use contract fixtures/local mock behavior, not a real BE.
- Further negative verification is deferred at the user's request. Pending cases
  are recorded as `it.todo` in `controllers/next-iteration.test.ts`.
- Automated visual browser verification is unavailable in this session.

## Final positive delivery check

- Focused positive suite: 10 passed; other cases intentionally skipped in this run.
- Latest typecheck and scoped ESLint: passed.
- Local HTTP smoke: detail 200, demo session 303, claim 201 CLAIM_CREATED,
  replay 200 CLAIM_REPLAYED with identical voucher, stock 62 before and after replay.
- This verifies the local mock, not the unavailable real BE.
- Default Turbopack build was blocked by environment process/port restrictions.
- `npm run build -- --webpack`: passed, including TypeScript and route generation.

## Code conventions

Keep indentation at 2 spaces and prefer explicit, readable functions. The target
flow remains presentation → controller → infrastructure/API → backend.
