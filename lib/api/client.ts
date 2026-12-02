import { redirectIfUnauthorized } from "./auth-redirect"

import type {
  ApiEnvelope,
  CampaignAvailability,
  CampaignCategory,
  CampaignDto,
  CampaignPageDto,
  CampaignSort,
  MerchantActivityAction,
  MerchantActivityPageDto,
  MerchantActivityResultCode,
  RedemptionDto,
  ValidationResultDto,
  VoucherDto,
  VoucherPageDto,
  VoucherPresentationDto,
  VoucherStatus,
} from "@/lib/server/v1/types"

const DEFAULT_API_BASE_URL = "/api/v1"

function normalizeBaseUrl(raw: string | undefined): string {
  const value = (raw ?? DEFAULT_API_BASE_URL).trim()
  if (!value) {
    return DEFAULT_API_BASE_URL
  }
  return value.replace(/\/+$/, "")
}

export const API_BASE_URL = normalizeBaseUrl(
  process.env.NEXT_PUBLIC_API_BASE_URL
)

export type ApiResult<T> =
  | {
      ok: true
      status: number
      code: string
      message: string
      data: T
      requestId: string
      serverTime: string
    }
  | {
      ok: false
      status: number
      code: string
      message: string
      data: null
      requestId: string | null
      serverTime: string | null
    }

export interface ApiRequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE"
  query?: Record<string, string | number | boolean | null | undefined>
  body?: unknown
  headers?: Record<string, string>
  signal?: AbortSignal
}

export function createIdempotencyKey(prefix = "fvh"): string {
  const randomPart =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 12)}`
  return `${prefix}-${randomPart}`.slice(0, 128)
}

export interface ListCampaignsQuery {
  limit?: number
  cursor?: string | null
  q?: string | null
  category?: CampaignCategory | null
  merchantId?: string | null
  location?: string | null
  availability?: CampaignAvailability | null
  sort?: CampaignSort | null
}

export interface ListMyVouchersQuery {
  limit?: number
  cursor?: string | null
  status?: VoucherStatus | null
}

export interface ValidateMerchantVoucherBody {
  code: string
  outletId: string
}

export interface RedeemMerchantVoucherBody {
  outletId: string
  billAmountIdr: number
}

export interface ListMerchantActivitiesQuery {
  limit?: number
  cursor?: string | null
  outletId?: string | null
  action?: MerchantActivityAction | null
  resultCode?: MerchantActivityResultCode | null
  from?: string | null
  to?: string | null
}

export class ApiClient {
  private readonly baseUrl: string

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = normalizeBaseUrl(baseUrl)
  }

  getBaseUrl(): string {
    return this.baseUrl
  }

  private buildUrl(
    path: string,
    query?: Record<string, string | number | boolean | null | undefined>
  ): string {
    const cleanPath = path.startsWith("/") ? path : `/${path}`
    const fullPath = `${this.baseUrl}${cleanPath}`

    if (!query) {
      return fullPath
    }

    const searchParams = new URLSearchParams()
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null && value !== "") {
        searchParams.set(key, String(value))
      }
    }

    const qs = searchParams.toString()
    return qs ? `${fullPath}?${qs}` : fullPath
  }

  async request<T>(
    path: string,
    options: ApiRequestOptions = {}
  ): Promise<ApiResult<T>> {
    const method = options.method ?? "GET"
    const url = this.buildUrl(path, options.query)

    const headers: Record<string, string> = {
      Accept: "application/json",
      ...options.headers,
    }

    let serializedBody: string | undefined
    if (options.body !== undefined) {
      headers["Content-Type"] = "application/json"
      serializedBody = JSON.stringify(options.body)
    }

    try {
      const response = await fetch(url, {
        method,
        headers,
        body: serializedBody,
        credentials: "include",
        cache: "no-store",
        signal: options.signal,
      })

      redirectIfUnauthorized(response.status)

      let envelope: ApiEnvelope<T | null> | null = null
      try {
        envelope = (await response.json()) as ApiEnvelope<T | null>
      } catch {
        envelope = null
      }

      if (response.ok && envelope && envelope.data !== null) {
        return {
          ok: true,
          status: response.status,
          code: envelope.code,
          message: envelope.message,
          data: envelope.data,
          requestId: envelope.requestId,
          serverTime: envelope.serverTime,
        }
      }

      return {
        ok: false,
        status: response.status,
        code: envelope?.code ?? "SERVER_ERROR",
        message: envelope?.message ?? "Request failed.",
        data: null,
        requestId: envelope?.requestId ?? null,
        serverTime: envelope?.serverTime ?? null,
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        throw error
      }
      return {
        ok: false,
        status: 0,
        code: "NETWORK_ERROR",
        message: "Network error while contacting API.",
        data: null,
        requestId: null,
        serverTime: null,
      }
    }
  }

  listCampaigns(
    query: ListCampaignsQuery = {},
    signal?: AbortSignal
  ): Promise<ApiResult<CampaignPageDto>> {
    return this.request<CampaignPageDto>("/campaigns", {
      method: "GET",
      query: { ...query },
      signal,
    })
  }

  getCampaign(
    campaignId: string,
    signal?: AbortSignal
  ): Promise<ApiResult<CampaignDto>> {
    return this.request<CampaignDto>(
      `/campaigns/${encodeURIComponent(campaignId)}`,
      {
        method: "GET",
        signal,
      }
    )
  }

  claimVoucher(
    campaignId: string,
    idempotencyKey: string = createIdempotencyKey("clm")
  ): Promise<ApiResult<VoucherDto>> {
    return this.request<VoucherDto>(
      `/campaigns/${encodeURIComponent(campaignId)}/claims`,
      {
        method: "POST",
        headers: {
          "Idempotency-Key": idempotencyKey,
        },
      }
    )
  }

  listMyVouchers(
    query: ListMyVouchersQuery = {},
    signal?: AbortSignal
  ): Promise<ApiResult<VoucherPageDto>> {
    return this.request<VoucherPageDto>("/me/vouchers", {
      method: "GET",
      query: { ...query },
      signal,
    })
  }

  getMyVoucherDetail(
    voucherId: string,
    signal?: AbortSignal
  ): Promise<ApiResult<VoucherPresentationDto>> {
    return this.request<VoucherPresentationDto>(
      `/me/vouchers/${encodeURIComponent(voucherId)}`,
      {
        method: "GET",
        signal,
      }
    )
  }

  validateMerchantVoucher(
    body: ValidateMerchantVoucherBody
  ): Promise<ApiResult<ValidationResultDto>> {
    return this.request<ValidationResultDto>("/merchant/vouchers/validate", {
      method: "POST",
      body,
    })
  }

  redeemMerchantVoucher(
    voucherId: string,
    body: RedeemMerchantVoucherBody,
    idempotencyKey: string = createIdempotencyKey("rdm")
  ): Promise<ApiResult<RedemptionDto>> {
    return this.request<RedemptionDto>(
      `/merchant/vouchers/${encodeURIComponent(voucherId)}/redeem`,
      {
        method: "POST",
        headers: {
          "Idempotency-Key": idempotencyKey,
        },
        body,
      }
    )
  }

  listMerchantActivities(
    query: ListMerchantActivitiesQuery = {},
    signal?: AbortSignal
  ): Promise<ApiResult<MerchantActivityPageDto>> {
    return this.request<MerchantActivityPageDto>("/merchant/activities", {
      method: "GET",
      query: { ...query },
      signal,
    })
  }
}

export const apiClient = new ApiClient()
