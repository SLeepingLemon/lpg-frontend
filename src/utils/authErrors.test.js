import { describe, expect, it } from 'vitest'
import { DEFAULT_AUTH_ERROR, getAuthErrorMessage } from './authErrors'

describe('getAuthErrorMessage', () => {
  it('maps device errors to friendly text', () => {
    expect(getAuthErrorMessage({ code: 'permission-denied' })).toBe("You don't have access to this device.")
    expect(getAuthErrorMessage({ code: 'device/not-found' })).toBe("This device hasn't sent any data yet.")
    expect(getAuthErrorMessage({ code: 'device/demo' })).toBe("Live data isn't available in demo mode.")
  })

  it('never shows a raw technical message', () => {
    expect(getAuthErrorMessage(new Error('Missing or insufficient permissions.'))).toBe(DEFAULT_AUTH_ERROR)
  })
})
