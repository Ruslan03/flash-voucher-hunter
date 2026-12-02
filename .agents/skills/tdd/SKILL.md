---
name: tdd
description: Apply Red, Green, and Refactor to positive cases first, preserve existing regression coverage, and record deferred negative cases as test todos for later iterations.
---

## Agreed Delivery Scope

Prioritize working positive flows for delivery. Apply Red → Green → Refactor to
those behaviors; record new negative and edge cases as descriptive `it.todo`
entries for the next iteration. Do not automatically expand into negative-case
implementation or verification after the positive flow passes. Resume those cases
when the user includes them in scope.

Preserve existing negative tests and error handling. A positive-only scope does
not authorize deleting coverage, hiding known failures, bypassing authentication,
or treating API failures as success. A bug explicitly assigned by the user is
in scope even if its regression test exercises a negative case.

## Workflow

1. Read the task, current implementation and test setup. Identify the smallest
   positive user journey and its observable result. Use existing Vitest, React
   Testing Library and happy-dom setup; follow the project's established commands.
2. **Red:** Write a focused positive-case test before changing production behavior.
   Run it and confirm it fails because the required behavior is absent or wrong.
   Resolve unrelated runner/setup failures before calling the result Red.
3. **Green:** Implement the smallest readable change that passes the test. Keep
   request methods, authentication, payloads and success responses contract-correct.
   Verify the confirmed result rather than just whether a request was sent.
4. **Refactor:** Improve names, duplication and component boundaries while tests
   remain green. A no-op refactor is fine. Do not add layers solely for testing.
5. Record deferred negative cases beside the relevant feature tests using `it.todo`.
   Distinguish behavior that is implemented but unverified from behavior not yet
   implemented. Preserve this distinction in test descriptions or nearby comments.
6. Run focused positive tests and relevant existing regression checks. Run scoped
   lint/typecheck and a build when warranted. Avoid broad or repeated verification
   when no changes, failures or unresolved concerns justify it. Respect an explicit
   instruction to skip negative verification; disclose which checks were not run.
7. Report actual Red/Green results, verification commands, deferred cases and any
   blockers in existing feature documentation or the handoff. No specific document
   tool or additional execution-plan file is required.

## Deferred Case Example

```ts
import { describe, it } from "vitest"

describe("claim voucher — next iteration", () => {
  // Implemented but not verified against the real backend.
  it.todo("reuses the same intent after a network timeout")

  // Not implemented yet.
  it.todo("shows a retry countdown for a rate-limited claim")
})
```

Use scenario-specific descriptions derived from the actual feature or contract.
Do not add empty passing tests or `expect(true)` placeholders. A todo is backlog,
not a passing test. Do not convert existing failing tests into todos to hide a
regression. When a deferred case returns to scope, replace its todo with a real
assertion and follow Red → Green → Refactor.

## Architecture and Readability

Follow feature-first **presentation → controller → infrastructure/API → backend**.
Test controllers with a substituted API boundary, API clients with mocked transport,
and UI through accessible interactions. Keep tests beside the feature code.
Do not introduce repositories, use cases, domain layers or composition containers
for this workflow. Preserve the current project root and existing shared components.

Use 2-space indentation, descriptive names and straightforward functions. Tests
should remain easy for teammates to read and continue manually.

## Verification Rules

- Apply this workflow to meaningful executable changes. Documentation-only and
  skill-instruction edits do not require running application tests.
- Behavior-preserving refactors start from passing relevant checks and remain green.
  If coverage is absent, add a meaningful characterization test first; do not force
  an artificial Red by deliberately breaking correct code.
- For visual, configuration or low-impact changes where a new unit test adds little
  value, define a concrete before/after check and use an appropriate existing,
  visual, smoke or build check. Avoid tests that mirror CSS or file names.
- Mock external dependencies at their boundaries, without mocking away the behavior
  being verified. Local fixtures and mock HTTP results do not prove real BE behavior.
- Report blocked checks as blocked. Diagnose runner issues and continue independent
  work; do not claim a positive flow is verified when its required test could not run.
- Deferring negative tests does not change contract requirements for sessions,
  idempotency or mutation results. Keep these correct within the delivered flow.
- Preserve known regression failures in the handoff. Do not weaken assertions or
  change snapshots merely to obtain a passing result.

## Completion

The requested positive flow has verified outcomes, readable implementation and
relevant checks that pass or have clearly reported blockers. Deferred negative
cases are recorded as todos, with their implementation status stated. Report
verified, unverified and unimplemented work separately; do not claim full negative
coverage or live BE verification from a positive mock test run.
