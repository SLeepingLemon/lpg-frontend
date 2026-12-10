export const APP_NAME = 'Smart LPG'
export const APP_TAGLINE = 'Smart Cylinder Safety & Management'
export const COPYRIGHT = '© 2026 Smart LPG'

export const DEVICE_ID = 'lpg-8cd0b2a7e06b'

// Must match the mother (`mother.ino`).
export const CYLINDER_CAPACITY_G = 500
export const CYLINDER_TARE_G = 220

/** Low mark on the LPG bar (%): the mother's 50 g low level. */
export const LOW_LPG_THRESHOLD_PERCENT = 10

/** Critical mark on the LPG bar (%): the mother's 25 g critical level. */
export const CRITICAL_LPG_THRESHOLD_PERCENT = 5

/**
 * How often the ESP32 is expected to send data (minutes). NOT FINAL — change
 * this one number once the firmware interval is decided; the stale/offline
 * thresholds below follow it.
 */
export const EXPECTED_PUBLISH_INTERVAL_MINUTES = 5

/** Missed 2 sends → "Delayed" device / stale reading warning. */
export const STALE_READING_MINUTES = EXPECTED_PUBLISH_INTERVAL_MINUTES * 2

/** Missed 3 sends → device "Offline". */
export const OFFLINE_READING_MINUTES = EXPECTED_PUBLISH_INTERVAL_MINUTES * 3

/** Background refresh interval for dashboard data (ms). 0 disables polling. */
export const DASHBOARD_POLL_INTERVAL_MS = 30_000

/** Background refresh for the header's device health + notifications (ms). */
export const HEADER_POLL_INTERVAL_MS = 30_000

/** Days of usage history loaded for the chart (the largest range option). */
export const USAGE_HISTORY_DAYS = 30
export const USAGE_RANGE_OPTIONS = [7, 14, 30]

/** Profile photo is resized to this square size (px) before saving. */
export const AVATAR_SIZE_PX = 256
export const AVATAR_MAX_UPLOAD_MB = 5

/** Password rules used by the register form. */
export const PASSWORD_MIN_LENGTH = 8
