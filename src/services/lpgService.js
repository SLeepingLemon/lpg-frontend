import { DEVICE_ID } from '../config/constants'
import { buildAlarmHistory, buildUsageHistory, buildUsageSummary } from '../mocks/lpgMockData'
// import { apiClient } from './apiClient'   // ← uncomment when the Express API is ready

/**
 * Alarm and usage data for the UI. They still return mock data after a short
 * delay; the live cylinder snapshot comes from LiveDeviceContext.
 * Replace each body with the call shown in its TODO(backend) comment — the
 * return shapes must stay the same.
 */

const MOCK_DELAY_MS = 450

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

/**
 * Alarm / detection history, newest first.
 * @returns {Promise<Array<{id, type, severity, message, timestamp, acknowledged}>>}
 */
export async function getAlarmHistory(cylinderId = DEVICE_ID) {
  // TODO(backend): return apiClient.get(`/api/cylinders/${cylinderId}/alarms?limit=20`)
  void cylinderId
  await delay(MOCK_DELAY_MS)
  return buildAlarmHistory().sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
}

/**
 * Usage statistics used for the days-remaining estimate.
 * @returns {Promise<{cylinderId, averageDailyUsageKg, periodDays}>}
 */
export async function getUsageSummary(cylinderId = DEVICE_ID) {
  // TODO(backend): return apiClient.get(`/api/cylinders/${cylinderId}/usage?days=14`)
  void cylinderId
  await delay(MOCK_DELAY_MS)
  return buildUsageSummary()
}

/**
 * kg of LPG used per day for the last `days` full days, oldest first.
 * @returns {Promise<Array<{date: 'YYYY-MM-DD', usedKg: number}>>}
 */
export async function getUsageHistory(cylinderId = DEVICE_ID, days = 30) {
  // TODO(backend): return apiClient.get(`/api/cylinders/${cylinderId}/usage/daily?days=${days}`)
  void cylinderId
  await delay(MOCK_DELAY_MS)
  return buildUsageHistory(days)
}

// TODO(backend): acknowledgeAlarm(alarmId) → apiClient.patch(`/api/alarms/${alarmId}`, { acknowledged: true })
