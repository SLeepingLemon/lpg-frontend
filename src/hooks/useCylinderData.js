import { useCallback } from 'react'
import { DASHBOARD_POLL_INTERVAL_MS, USAGE_HISTORY_DAYS } from '../config/constants'
import { getUsageHistory } from '../services/lpgService'
import { usePolledResource } from './usePolledResource'

/**
 * Daily usage history (still mock data).
 * The live cylinder snapshot comes from useLiveDevice.
 */
export function useCylinderData({ pollIntervalMs = DASHBOARD_POLL_INTERVAL_MS } = {}) {
  const fetcher = useCallback(async () => ({ usageHistory: await getUsageHistory(USAGE_HISTORY_DAYS) }), [])

  return usePolledResource('cylinder', fetcher, { pollIntervalMs })
}
