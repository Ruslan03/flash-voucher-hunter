"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { campaignApi } from "../infrastructure/campaign-api"
import type {
  Campaign,
  CampaignError,
  CampaignApi,
  ClaimReceipt,
} from "../types/api"

const finalErrors = new Set([
  "REQUEST_INVALID",
  "FORBIDDEN",
  "RESOURCE_NOT_FOUND",
  "CAMPAIGN_NOT_LIVE",
  "SOLD_OUT",
  "CLAIM_LIMIT_REACHED",
  "IDEMPOTENCY_CONFLICT",
])

// Persist only the intent key, never session credentials or voucher secrets.
function readPendingKey(storageKey: string): string | null {
  try {
    const key = sessionStorage.getItem(storageKey)
    return key && key.length >= 16 && key.length <= 128 ? key : null
  } catch {
    return null
  }
}
function savePendingKey(storageKey: string, key: string | null) {
  try {
    if (key) sessionStorage.setItem(storageKey, key)
    else sessionStorage.removeItem(storageKey)
  } catch {
    // In-memory retry still works when browser storage is disabled.
  }
}

export function useVoucherDetailController(
  id: string,
  api: CampaignApi = campaignApi
) {
  const [campaign, setCampaign] = useState<Campaign | null>(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [detailError, setDetailError] = useState<CampaignError | null>(null)
  const [claimError, setClaimError] = useState<CampaignError | null>(null)
  const [receipt, setReceipt] = useState<ClaimReceipt | null>(null)
  const [claiming, setClaiming] = useState(false)
  const [pending, setPending] = useState(false)
  const [serverNow, setServerNow] = useState(0)
  const [localNow, setLocalNow] = useState(0)
  const [claimRetryAt, setClaimRetryAt] = useState(0)
  const [detailRetryAt, setDetailRetryAt] = useState(0)
  const clock = useRef({ serverTime: 0, receivedAt: 0 })
  const alive = useRef(false)
  const busy = useRef(false)
  const sequence = useRef(0)
  const intentKey = useRef<string | null>(null)
  const retryDeadline = useRef(0)
  const storageKey = `fvh:claim-intent:${id}`

  const refresh = useCallback(
    async (clearClaimError = true) => {
      const requestNumber = ++sequence.current
      setRefreshing(true)
      const result = await api.getCampaign(id)
      if (!alive.current || sequence.current !== requestNumber) return
      setLoading(false)
      setRefreshing(false)
      if (!result.ok) {
        setDetailError(result.error)
        setDetailRetryAt(
          Date.now() + (result.error.retryAfterSeconds ?? 0) * 1000
        )
        return
      }
      setDetailError(null)
      if (clearClaimError) setClaimError(null)
      setCampaign(result.value)
      clock.current = {
        serverTime: result.value.serverTime,
        receivedAt: performance.now(),
      }
      setServerNow(result.value.serverTime)
    },
    [api, id]
  )

  useEffect(() => {
    alive.current = true
    intentKey.current = readPendingKey(storageKey)
    setPending(intentKey.current !== null)
    setLocalNow(Date.now())
    void refresh()
    const interval = setInterval(() => {
      setLocalNow(Date.now())
      if (clock.current.serverTime) {
        setServerNow(
          clock.current.serverTime +
            performance.now() -
            clock.current.receivedAt
        )
      }
    }, 1000)
    return () => {
      alive.current = false
      sequence.current += 1
      clearInterval(interval)
    }
  }, [refresh, storageKey])

  let state = campaign?.state
  if (campaign && serverNow >= campaign.endsAt) state = "ended"
  else if (campaign && state === "upcoming" && serverNow >= campaign.startsAt) {
    state = campaign.remaining > 0 ? "live" : "sold-out"
  }
  if (claimError?.code === "SOLD_OUT") state = "sold-out"
  const currentCampaign = campaign
    ? {
        ...campaign,
        state: state!,
        remaining: claimError?.code === "SOLD_OUT" ? 0 : campaign.remaining,
      }
    : null
  const target = state === "upcoming" ? campaign?.startsAt : campaign?.endsAt
  const seconds = target
    ? Math.max(0, Math.ceil((target - serverNow) / 1000))
    : 0
  const claimRetrySeconds = Math.max(
    0,
    Math.ceil((claimRetryAt - localNow) / 1000)
  )
  const detailRetrySeconds = Math.max(
    0,
    Math.ceil((detailRetryAt - localNow) / 1000)
  )
  const blocked = claimError !== null && finalErrors.has(claimError.code)
  const canClaim =
    !claiming &&
    !blocked &&
    claimRetrySeconds === 0 &&
    (pending || state === "live")

  async function claim() {
    if (
      busy.current ||
      !campaign ||
      Date.now() < retryDeadline.current ||
      blocked
    )
      return
    if (!intentKey.current && state !== "live") return
    if (receipt && campaign.claimLimit === 1) return
    busy.current = true
    setClaiming(true)
    setClaimError(null)
    intentKey.current ??= crypto.randomUUID()
    savePendingKey(storageKey, intentKey.current)
    setPending(true)

    try {
      const result = await api.claimVoucher(id, intentKey.current)
      if (!alive.current) return
      if (result.ok) {
        setReceipt(result.value)
        intentKey.current = null
        savePendingKey(storageKey, null)
        setPending(false)
        await refresh(false)
      } else {
        setClaimError(result.error)
        retryDeadline.current =
          Date.now() + (result.error.retryAfterSeconds ?? 0) * 1000
        setClaimRetryAt(retryDeadline.current)
        setLocalNow(Date.now())
        if (finalErrors.has(result.error.code)) {
          intentKey.current = null
          savePendingKey(storageKey, null)
          setPending(false)
        }
        if (["CAMPAIGN_NOT_LIVE", "SOLD_OUT"].includes(result.error.code))
          await refresh(false)
      }
    } finally {
      busy.current = false
      if (alive.current) setClaiming(false)
    }
  }

  return {
    campaign: currentCampaign,
    loading,
    refreshing,
    detailError,
    claimError,
    receipt,
    claiming,
    seconds,
    pending,
    canClaim,
    claimRetrySeconds,
    detailRetrySeconds,
    claim,
    refresh,
  }
}
