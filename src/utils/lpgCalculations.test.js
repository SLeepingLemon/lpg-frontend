import { describe, expect, it } from 'vitest'
import { formatGrams } from './formatters'
import { averageDailyUsage, estimateDaysRemaining, isReadingStale, toCylinderView } from './lpgCalculations'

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
    expect(toCylinderView(at({ totalKg: 0.045, level: 'low', lpgG: 45, grossG: 265, percent: 9 }), null, NOW)).toMatchObject({
      lpgG: 45,
      capacityG: 500,
      percent: 9,
      status: 'low',
      isStale: false,
    })
  })
  it('leaves out gross, tare and the reading time', () => {
    const view = toCylinderView(at({ level: 'low', lpgG: 45, grossG: 265, percent: 9 }), null, NOW)
    expect(view).not.toHaveProperty('grossG')
    expect(view).not.toHaveProperty('tareG')
    expect(view).not.toHaveProperty('lastReadingAt')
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
    expect(toCylinderView(at({ level: 'normal', lpgG: 450 }), { averageDailyUsageG: 350 }, NOW)).toMatchObject({
      dailyUsageG: 350,
      daysRemaining: 1,
    })
  })
})
