import { useCallback } from 'react'
import { DASHBOARD_POLL_INTERVAL_MS, USAGE_HISTORY_DAYS } from '../config/constants'
import { getAlarmHistory, getUsageHistory } from '../services/lpgService'
import { usePolledResource } from './usePolledResource'

/**
 * Alarms and daily usage history (still mock data).
 * The live cylinder snapshot comes from useLiveDevice.
 */
export function useCylinderData({ pollIntervalMs = DASHBOARD_POLL_INTERVAL_MS } = {}) {
  const fetcher = useCallback(async () => {
    const [alarms, usageHistory] = await Promise.all([getAlarmHistory(), getUsageHistory(USAGE_HISTORY_DAYS)])
    return { alarms, usageHistory }
  }, [])

  return usePolledResource('cylinder', fetcher, { pollIntervalMs })
}
