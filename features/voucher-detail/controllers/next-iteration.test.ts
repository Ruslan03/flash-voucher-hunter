import { describe, it } from "vitest"

// Deferred at the user's request: prioritize delivery of the positive flow.
describe("next iteration — not verified yet", () => {
  it.todo("preserves Retry-After across navigation and reload")
  it.todo(
    "handles a pending intent older than the backend idempotency retention window"
  )
  it.todo("verifies browser camera/QR and current wallet status after a replay")
  it.todo(
    "verifies real backend CORS, trusted Origin and session-cookie configuration"
  )
  it.todo("verifies multi-process backend concurrency and transaction rollback")
})
