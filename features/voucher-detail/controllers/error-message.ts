import type { CampaignError } from "../types/api"

const messages: Record<string, string> = {
  REQUEST_INVALID:
    "The request is invalid. Refresh this page before trying again.",
  UNAUTHENTICATED:
    "Sign in to claim this voucher. Your session may have expired.",
  FORBIDDEN:
    "This account cannot claim vouchers, or the request origin is not allowed.",
  RESOURCE_NOT_FOUND: "This campaign is no longer available.",
  CAMPAIGN_NOT_LIVE:
    "This campaign is not open for claims. Refresh its latest status.",
  SOLD_OUT: "All vouchers have been issued. This campaign is sold out.",
  CLAIM_LIMIT_REACHED:
    "You have reached this campaign's claim limit. Check My Vouchers.",
  IDEMPOTENCY_CONFLICT:
    "This claim conflicts with a previous request. Check My Vouchers before starting again.",
  REQUEST_IN_PROGRESS:
    "Your claim is still being processed. Retry to check the same request.",
  RATE_LIMITED: "Too many requests. Wait before trying again.",
  SERVER_ERROR:
    "The server could not confirm the result. Retry to check the same claim.",
  TEMPORARILY_UNAVAILABLE:
    "The service is temporarily unavailable. Retry after the indicated delay.",
  NETWORK_ERROR:
    "The connection was interrupted. Retry to check the same claim.",
  TIMEOUT_ERROR: "The request timed out. Retry to check the same claim.",
  INVALID_RESPONSE:
    "The service returned an unexpected response. Retry to check the same claim.",
}

export function errorMessage(error: CampaignError): string {
  return (
    messages[error.code] ?? "Unable to complete this request. Please try again."
  )
}
