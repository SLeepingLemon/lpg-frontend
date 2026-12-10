import { CYLINDER_CAPACITY_G, CYLINDER_TARE_G, STALE_READING_MINUTES } from '../config/constants'

// Pure functions only — no React, no I/O — so they work with mock or real data.

export const CYLINDER_STATUS = {
  NORMAL: 'normal',
  LOW: 'low',
  CRITICAL: 'critical',
  OFFLINE: 'offline',
}

/** Days until empty at the given average usage. Returns null if usage is unknown or zero. */
export function estimateDaysRemaining(lpgG, dailyUsageG) {
  if (!Number.isFinite(lpgG) || !Number.isFinite(dailyUsageG) || dailyUsageG <= 0) return null
  return Math.floor(Math.max(0, lpgG) / dailyUsageG)
}

export function isReadingStale(timestamp, now = Date.now(), staleMinutes = STALE_READING_MINUTES) {
  const time = new Date(timestamp).getTime()
  return Number.isNaN(time) || now - time > staleMinutes * 60_000
}

/** Average kg/day over a usage history ([{ date, usedKg }]). Null when empty. */
export function averageDailyUsage(history) {
  const values = (history ?? []).map((d) => d.usedKg).filter(Number.isFinite)
  if (!values.length) return null
  return round(values.reduce((sum, v) => sum + v, 0) / values.length, 2)
}

export function toCylinderView(device, usage, now = Date.now()) {
  const { sentAt, weight = {}, gas, tilt } = device.latest ?? {}
  const dailyUsageG = Math.round(usage?.averageDailyUsageKg * 1000)
  const known = [CYLINDER_STATUS.NORMAL, CYLINDER_STATUS.LOW, CYLINDER_STATUS.CRITICAL].includes(weight.level)

  return {
    lpgG: weight.lpgG,
    grossG: weight.grossG,
    tareG: CYLINDER_TARE_G,
    capacityG: CYLINDER_CAPACITY_G,
    percent: weight.percent,
    status: known ? weight.level : CYLINDER_STATUS.OFFLINE,
    dailyUsageG,
    daysRemaining: estimateDaysRemaining(weight.lpgG, dailyUsageG),
    isStale: isReadingStale(sentAt, now),
    lastReadingAt: sentAt,
    gas,
    tilt,
  }
}

function round(value, decimals) {
  const factor = 10 ** decimals
  return Math.round(value * factor) / factor
}
