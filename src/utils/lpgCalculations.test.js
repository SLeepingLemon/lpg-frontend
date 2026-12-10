import { describe, expect, it } from 'vitest'
import { formatGrams } from './formatters'
import {
  DEVICE_CONNECTION,
  averageDailyUsage,
  estimateDaysRemaining,
  getDeviceConnection,
  isReadingStale,
  toCylinderView,
} from './lpgCalculations'

const NOW = Date.parse('2026-11-26T12:00:00Z')
const minutesAgo = (m) => new Date(NOW - m * 60_000).toISOString()
const at = (weight) => ({ deviceId: 'd', latest: { sentAt: minutesAgo(1), weight } })

describe('estimateDaysRemaining', () => {
  it('floors LPG / daily usage', () => {
    expect(estimateDaysRemaining(450, 350)).toBe(1)
  })
  it('returns null when usage is zero', () => {
    expect(estimateDaysRemaining(450, 0)).toBeNull()
  })
})

describe('isReadingStale', () => {
  it('flags readings older than the limit', () => {
    expect(isReadingStale(minutesAgo(5), NOW, 15)).toBe(false)
    expect(isReadingStale(minutesAgo(16), NOW, 15)).toBe(true)
  })
  it('treats invalid timestamps as stale', () => {
    expect(isReadingStale('not-a-date', NOW)).toBe(true)
  })
})

describe('getDeviceConnection', () => {
  it('moves from online → delayed → offline as the last-seen time ages', () => {
    expect(getDeviceConnection(minutesAgo(1), NOW, 10, 15)).toBe(DEVICE_CONNECTION.ONLINE)
    expect(getDeviceConnection(minutesAgo(11), NOW, 10, 15)).toBe(DEVICE_CONNECTION.DELAYED)
    expect(getDeviceConnection(minutesAgo(16), NOW, 10, 15)).toBe(DEVICE_CONNECTION.OFFLINE)
  })
  it('treats a missing timestamp as offline', () => {
    expect(getDeviceConnection(null, NOW)).toBe(DEVICE_CONNECTION.OFFLINE)
  })
})

describe('averageDailyUsage', () => {
  it('averages usedKg and ignores invalid entries', () => {
    expect(averageDailyUsage([{ usedKg: 0.3 }, { usedKg: 0.4 }, { usedKg: null }])).toBe(0.35)
  })
  it('returns null for an empty history', () => {
    expect(averageDailyUsage([])).toBeNull()
  })
})

describe('toCylinderView', () => {
  it("shows the worker's values and the mother's level", () => {
    expect(toCylinderView(at({ totalKg: 0.045, level: 'low', lpgG: 45, grossG: 265, percent: 9 }), null, NOW)).toMatchObject({
      lpgG: 45,
      grossG: 265,
      tareG: 220,
      capacityG: 500,
      percent: 9,
      status: 'low',
      isStale: false,
    })
  })
  it('leaves weights empty while the cylinder is lifted', () => {
    const view = toCylinderView(at({ level: 'normal' }), null, NOW)
    expect(view).toMatchObject({ lpgG: undefined, status: 'normal', daysRemaining: null })
    expect(formatGrams(view.lpgG)).toBe('—')
  })
  it('is offline with no reading or no known level', () => {
    expect(toCylinderView({ deviceId: 'd', latest: null }, null, NOW).status).toBe('offline')
    expect(toCylinderView(at({ totalKg: 0.01 }), null, NOW).status).toBe('offline')
  })
  it('estimates days from the mock usage in grams', () => {
    expect(toCylinderView(at({ level: 'normal', lpgG: 450 }), { averageDailyUsageKg: 0.35 }, NOW)).toMatchObject({
      dailyUsageG: 350,
      daysRemaining: 1,
    })
  })
})
