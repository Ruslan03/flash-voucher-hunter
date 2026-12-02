# Simple Feature API Integration

## Structure

Use the current project root; do not add `src/` solely for integration.

```text
app/
  vouchers/[id]/page.tsx                # Thin route entry
  api/v1/campaigns/[id]/route.ts        # Authorized local mock
  api/v1/campaigns/[id]/claims/route.ts
features/voucher-detail/
  components/                          # Page sections and presentation container
  controllers/
    use-voucher-detail-controller.ts   # UI state and API workflow
    to-voucher-detail.ts               # Display mapping, when useful
  infrastructure/
    campaign-api.ts                    # HTTP requests and response mapping
    api-dto.ts                         # Transport payload shapes
    validate-response.ts               # Runtime guards, when useful
  types/                               # Feature data and result types
```

This is a placement example, not a required file count. Keep small features small.
Tests live beside the code they verify. Reuse existing shared components and mock
utilities. Remove replaced feature code once its replacement is working.

## Responsibilities

| Area | Owns |
| --- | --- |
| Presentation | Sections, rendering, accessible interactions and callbacks |
| Controller | Loading, submit state, duplicate-click guards, countdown, retry intent, API orchestration and feedback |
| Infrastructure/API | Fetch, URL/env configuration, request headers, cookie credentials, timeout, response validation and result mapping |
| Types | Shared feature models and result shapes without additional behavior layers |
| Route entry | Framework parameters and rendering the feature |
| Mock API route | Contract-compatible local responses and explicitly authorized test behavior |

Controllers may import concrete infrastructure functions directly. Presentation
calls the controller; it should not duplicate HTTP calls. Infrastructure must not
import presentation or controllers. Avoid circular imports. Do not introduce
repository interfaces, use-case wrappers, composition factories or DI containers.
An optional API parameter in a controller is enough to substitute test transport.

## Data and Runtime Boundaries

- Validate fields the UI relies on at the API boundary. Type assertions alone do
  not validate JSON. Map names, dates, nullable values and envelopes explicitly.
- Return useful feature data or a meaningful error result. Keep raw HTTP responses
  and transport headers in infrastructure; expose retry delays only when needed.
- The controller prepares display data. Do not fill missing merchant fields with
  fictional ratings, hours or outlets presented as authoritative API data.
- Keep server credentials and server-only mock state outside client bundles.
  Never pass server objects or ordinary callbacks across a Server Component to
  Client Component boundary. Pass serializable parameters and let client
  controllers call browser-safe API functions.
- Make freshness and credential behavior explicit. Private data must not leak
  through shared caches. Never add mutation retries without contract support.
- Keep a mock's limitations visible in developer documentation. Demo helpers and
  in-memory state are not production authentication or transaction implementations.

## Delivery Order

First verify the requested positive user journey from API data to confirmed UI
result, including any required refresh. Then address negative cases. When the user
explicitly narrows delivery to positives, record deferred scenarios as `it.todo`
without expanding verification or deleting working coverage. Report local mock
results separately from live backend results.
