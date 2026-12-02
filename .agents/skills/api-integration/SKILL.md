---
name: api-integration
description: Integrate frontend features with API contracts through controllers and infrastructure API clients, including authorized local mocks and staged positive and negative case delivery.
---

## Agreed Architecture

Use feature-first development with this direct flow:

**Presentation → controller → infrastructure/API client → backend**

The API client belongs in `infrastructure/`. The controller calls it directly.
Do not introduce repositories, use cases, domain layers, composition layers,
or dependency injection containers for this workflow. Small types and optional
function parameters for testing are sufficient.

Follow [simple architecture](references/simple-architecture.md) for file placement,
responsibilities and runtime boundaries. Preserve the repository's existing root:
use `features/<feature>/` here; use `src/features/` only in projects already using
`src/`. Do not migrate unrelated features.

## Code Style

- Use 2-space indentation and the project's formatter.
- Write code teammates can continue manually: descriptive names, short functions,
  explicit branches and straightforward async/await.
- Prefer simple functions and React controller hooks over new abstractions.
- Reuse section components and shared UI primitives. Keep HTTP details out of UI.
- Remove obsolete feature preview hooks, fixtures and redundant layers after their
  replacements work. Preserve unrelated code and tests.

## Workflow

1. Read the feature spec, API contracts, current implementation and env configuration.
   Identify paths, authentication, headers, bodies, envelopes and business codes.
   Record unresolved contract details without silently inventing business rules.
2. Implement the positive flow first: load detail/list data, submit the mutation,
   display the confirmed result and refresh authoritative data where needed.
3. Keep transport and response validation in `infrastructure/`; put loading,
   countdown, submit guards, retries and UI feedback state in the controller.
   Presentation receives display data and callbacks.
4. If the BE is unavailable and local mocks are authorized, implement the contracted
   endpoints under `app/api`, keeping methods, headers, envelopes and success codes
   consistent with the contract. Configure a public API base URL through env so
   switching to the BE does not require changing feature code.
5. Verify the positive flow using focused tests and, when available, a local HTTP
   smoke test. Run relevant lint/typecheck and a build when warranted. Reuse passing
   checks unless changes or failures justify another run.
6. After positive delivery, continue negative cases within the user's current scope.
   If the user asks to defer negative verification, stop expanding that work and
   record unimplemented or unverified scenarios as descriptive `it.todo` cases
   beside the feature's tests. Preserve existing passing tests and error handling.
7. Document configuration, actual verification results and remaining work in existing
   feature documentation or the handoff. Do not require a particular documentation
   tool or create an unrelated execution plan.

## Verification Scope

Read the local [TDD skill](../tdd/SKILL.md) when changing executable code and apply
Red → Green → Refactor to the behavior currently in scope. Apply its testing guidance
with the simple architecture above; do not add repository/use-case layers to match
its examples. Documentation-only changes do not require application tests.

The user's explicit scope takes precedence: positive-only delivery does not require
completing deferred negative verification. Do not use time pressure alone to skip
checks; follow the user's stated prioritization. Keep three outcomes distinct:
verified, implemented but unverified, and not implemented. `it.todo` is a backlog
entry, not evidence that a case passes.

## Contract and Mock Rules

- Do not change backend contracts or invent production endpoints. Label mock-only
  helpers, such as demo login, separately and keep them disabled for real BE use.
- Mock authorization and sessions must be explicit. Do not treat a client persona
  store as a real server session or silently bypass protected endpoint behavior.
- Use existing env conventions. Here, `NEXT_PUBLIC_API_BASE_URL` is a public backend
  origin without `/api/v1`; empty uses local mock routes. Restart/rebuild after changes.
  Never place credentials in public env variables or source files.
- Preserve cookie, trusted Origin and CORS requirements. The browser supplies Cookie
  and Origin; do not fabricate these headers in browser code.
- Follow the mutation's idempotency contract: reuse a key for retries of the same
  intent after uncertain outcomes. Do not guess mutation success, decrement stock
  on replay, or fabricate voucher secrets missing from the response.
- Preserve meaningful error codes instead of mapping every conflict to sold out.
  Deferring exhaustive negative verification does not justify unsafe retries or
  reporting failed requests as success.
- Use server timestamps for time-sensitive UI when provided. Fetch fresh inventory
  from the server instead of assuming the mutation response contains it.
- A local in-memory mock proves frontend contract wiring, not real BE authentication,
  database transactions, distributed concurrency or persistence. State those limits.

## Completion

Deliver the requested integration scope with readable code, obsolete feature code
removed, configuration documented and actual checks reported. Identify whether
verification used contract fixtures, local HTTP mocks or a real BE. List deferred
cases and environment blockers without presenting them as completed work.
