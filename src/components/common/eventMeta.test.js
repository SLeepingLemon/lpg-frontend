import { describe, expect, it } from 'vitest'
import { bellEvents, eventMeta, isNewer } from './eventMeta'

const event = (type, occurredAt = '2026-12-15T08:00:00.000Z') => ({ id: type, type, occurredAt })
const ALL = ['gas_leak', 'scale_tilted', 'lpg_low', 'lpg_critical', 'lpg_refilled', 'device_offline', 'scale_flat', 'device_online']

describe('events', () => {
  it('rings the bell for 6 types and keeps upright and online in History only', () => {
    expect(bellEvents(ALL.map((type) => event(type))).map((e) => e.type)).toEqual(ALL.slice(0, 6))
  })

  it('counts an event as new only when it is after the seen time', () => {
    const leak = event('gas_leak', '2026-12-15T08:00:00.000Z')
    expect(isNewer(leak, '2026-12-15T07:59:59.000Z')).toBe(true)
    expect(isNewer(leak, '2026-12-15T08:00:00.000Z')).toBe(false)
    expect(isNewer(leak, null)).toBe(true)
  })

  it('shows an unknown type by its raw name as Info, outside the bell', () => {
    expect(eventMeta('valve_closed')).toMatchObject({ label: 'valve_closed', severity: 'info', bell: false })
    expect(bellEvents([event('valve_closed')])).toEqual([])
  })
})
