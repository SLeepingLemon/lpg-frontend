import { CYLINDER_CAPACITY_G, FULL_CYLINDER_DAYS, STALE_READING_MINUTES } from '../config/constants'

// Pure functions only — no React, no I/O — so they work with mock or real data.

export const CYLINDER_STATUS = {
  NORMAL: 'normal',
  LOW: 'low',
  CRITICAL: 'critical',
  OFFLINE: 'offline',
  NONE: 'none',
}

/** Days left by the device screen's rule: a full cylinder lasts FULL_CYLINDER_DAYS. Null without a weight. */
export function estimateDaysRemaining(lpgG) {
  if (!Number.isFinite(lpgG)) return null
  return Math.min(FULL_CYLINDER_DAYS, Math.floor((Math.max(0, lpgG) * FULL_CYLINDER_DAYS) / CYLINDER_CAPACITY_G))
}

export function isReadingStale(timestamp, now = Date.now(), staleMinutes = STALE_READING_MINUTES) {
  const time = new Date(timestamp).getTime()
  return Number.isNaN(time) || now - time > staleMinutes * 60_000
}

/** Average g/day over a usage history ([{ date, usedG }]). Null when empty. */
export function averageDailyUsage(history) {
  const values = (history ?? []).map((d) => d.usedG).filter(Number.isFinite)
  if (!values.length) return null
  return round(values.reduce((sum, v) => sum + v, 0) / values.length, 1)
}

export function toCylinderView(device, now = Date.now()) {
  const { sentAt, weight = {}, gas, tilt } = device.latest ?? {}
  const known = [CYLINDER_STATUS.NORMAL, CYLINDER_STATUS.LOW, CYLINDER_STATUS.CRITICAL].includes(weight.level)

  return {
    lpgG: weight.lpgG,
    capacityG: CYLINDER_CAPACITY_G,
    percent: weight.percent,
    status: known ? weight.level : device.latest ? CYLINDER_STATUS.NONE : CYLINDER_STATUS.OFFLINE,
    daysRemaining: estimateDaysRemaining(weight.lpgG),
    isStale: isReadingStale(sentAt, now),
    gas,
    tilt,
  }
}

function round(value, decimals) {
  const factor = 10 ** decimals
  return Math.round(value * factor) / factor
}
