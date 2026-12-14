import { describe, expect, it } from 'vitest'
import { formatGrams } from './formatters'
import { averageDailyUsage, estimateDaysRemaining, isReadingStale, toCylinderView } from './lpgCalculations'

const NOW = Date.parse('2026-11-26T12:00:00Z')
const minutesAgo = (m) => new Date(NOW - m * 60_000).toISOString()
const at = (weight) => ({ deviceId: 'd', latest: { sentAt: minutesAgo(1), weight } })

describe('estimateDaysRemaining', () => {
  it('matches the device screen: 500 g lasts 30 days', () => {
    expect([100, 8, 20, 32, 50, 16, 17, 250, 500, 520].map((g) => estimateDaysRemaining(g))).toEqual([6, 0, 1, 1, 3, 0, 1, 15, 30, 30])
  })
  it('has no estimate without a weight', () => {
    expect(estimateDaysRemaining(undefined)).toBeNull()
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

describe('averageDailyUsage', () => {
  it('averages usedG and ignores invalid entries', () => {
    expect(averageDailyUsage([{ usedG: 20 }, { usedG: 25 }, { usedG: null }])).toBe(22.5)
  })
  it('returns null for an empty history', () => {
    expect(averageDailyUsage([])).toBeNull()
  })
})

describe('toCylinderView', () => {
  it("shows the worker's values and the mother's level", () => {
    expect(toCylinderView(at({ totalKg: 0.045, level: 'low', lpgG: 45, grossG: 265, percent: 9 }), NOW)).toMatchObject({
      lpgG: 45,
      capacityG: 500,
      percent: 9,
      status: 'low',
      isStale: false,
    })
  })
  it('leaves out gross, tare and the reading time', () => {
    const view = toCylinderView(at({ level: 'low', lpgG: 45, grossG: 265, percent: 9 }), NOW)
    expect(view).not.toHaveProperty('grossG')
    expect(view).not.toHaveProperty('tareG')
    expect(view).not.toHaveProperty('lastReadingAt')
  })
  it('leaves weights empty while the cylinder is lifted', () => {
    const view = toCylinderView(at({ level: 'normal' }), NOW)
    expect(view).toMatchObject({ lpgG: undefined, status: 'normal', daysRemaining: null })
    expect(formatGrams(view.lpgG)).toBe('—')
  })
  it('is offline with no reading or no known level', () => {
    expect(toCylinderView({ deviceId: 'd', latest: null }, NOW).status).toBe('offline')
    expect(toCylinderView(at({ totalKg: 0.01 }), NOW).status).toBe('offline')
  })
  it('estimates days from the gas left', () => {
    const view = toCylinderView(at({ level: 'normal', lpgG: 450 }), NOW)
    expect(view.daysRemaining).toBe(27)
    expect(view).not.toHaveProperty('dailyUsageG')
  })
})
