import { describe, expect, it } from 'vitest'
import { normalizeDeviceId, pickDevice, sortDevices } from './devices'

describe('devices', () => {
  it('trims and lowercases an ID', () => {
    expect(normalizeDeviceId('  LPG-8CD0B2A7E06B ')).toBe('lpg-8cd0b2a7e06b')
  })

  it('picks the remembered device, else the first, else null', () => {
    const a = { deviceId: 'a' }
    const b = { deviceId: 'b' }
    expect(pickDevice([a, b], 'b')).toBe(b)
    expect(pickDevice([a, b], 'gone')).toBe(a)
    expect(pickDevice([], 'b')).toBeNull()
  })

  it('sorts by name, falling back to the ID', () => {
    const list = [{ deviceId: 'lpg-2' }, { deviceId: 'x', name: 'Kitchen' }, { deviceId: 'lpg-1' }]
    expect(sortDevices(list).map((d) => d.deviceId)).toEqual(['x', 'lpg-1', 'lpg-2'])
  })
})
