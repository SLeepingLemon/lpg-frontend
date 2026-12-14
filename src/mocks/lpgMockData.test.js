import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { buildUsageHistory } from './lpgMockData'

describe('usage mock on Dec 27', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 11, 27, 9))
  })
  afterEach(() => vi.useRealTimers())

  it('has usage only on the 3 days before today', () => {
    const history = buildUsageHistory(7)
    expect(history.map((d) => d.date)).toEqual([
      '2026-12-20',
      '2026-12-21',
      '2026-12-22',
      '2026-12-23',
      '2026-12-24',
      '2026-12-25',
      '2026-12-26',
    ])
    expect(history.filter((d) => d.usedG !== null).map((d) => d.date)).toEqual(['2026-12-24', '2026-12-25', '2026-12-26'])
  })

  it('rises from the oldest to the newest of the 3 days, 15–19 g each', () => {
    const used = buildUsageHistory(7).slice(-3).map((d) => d.usedG)
    expect(used).toEqual([...used].sort((a, b) => a - b))
    expect(used.every((g) => g >= 15 && g <= 19)).toBe(true)
  })
})
