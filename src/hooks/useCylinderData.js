import { useCallback } from 'react'
import { DASHBOARD_POLL_INTERVAL_MS, USAGE_HISTORY_DAYS } from '../config/constants'
import { getAlarmHistory, getUsageHistory, getUsageSummary } from '../services/lpgService'
import { usePolledResource } from './usePolledResource'

/**
 * Alarms, usage summary and daily usage history (still mock data).
 * The live cylinder snapshot comes from useLiveDevice.
 */
export function useCylinderData({ cylinderId, pollIntervalMs = DASHBOARD_POLL_INTERVAL_MS } = {}) {
  const fetcher = useCallback(async () => {
    const [alarms, usage, usageHistory] = await Promise.all([
      getAlarmHistory(cylinderId),
      getUsageSummary(cylinderId),
      getUsageHistory(cylinderId, USAGE_HISTORY_DAYS),
    ])
    return { alarms, usage, usageHistory }
  }, [cylinderId])

  return usePolledResource(`cylinder:${cylinderId ?? 'default'}`, fetcher, { pollIntervalMs })
}
