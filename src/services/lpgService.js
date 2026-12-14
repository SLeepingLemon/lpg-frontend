import { buildUsageHistory } from '../mocks/lpgMockData'
// import { apiClient } from './apiClient'   // ← uncomment when the Express API is ready

/**
 * Usage data for the UI. It still returns mock data after a short delay;
 * the live cylinder snapshot comes from LiveDeviceContext.
 * Replace the body with the call shown in its TODO(backend) comment — the
 * return shape must stay the same.
 */

const MOCK_DELAY_MS = 450

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

/**
 * Grams of LPG used per day for the last `days` full days, oldest first.
 * @returns {Promise<Array<{date: 'YYYY-MM-DD', usedG: number | null}>>}
 */
export async function getUsageHistory(days = 30) {
  // TODO(backend): return apiClient.get(`/api/cylinders/${cylinderId}/usage/daily?days=${days}`)
  await delay(MOCK_DELAY_MS)
  return buildUsageHistory(days)
}
