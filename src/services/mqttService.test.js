import { describe, expect, it } from 'vitest'
import { parseConnection } from './mqttService'

describe('parseConnection', () => {
  it('reads the connection status', () => {
    expect(parseConnection('{"connection":"online"}')).toBe('online')
    expect(parseConnection('{"connection":"offline"}')).toBe('offline')
  })

  it('ignores anything else', () => {
    expect(parseConnection('{"connection":"rebooting"}')).toBeNull()
    expect(parseConnection('not json')).toBeNull()
  })
})
