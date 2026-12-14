// Realistic mock payloads, shaped like the planned Express API responses.
// Only services may import this file.

const DAY = 86_400_000

const USAGE_DAYS = 3

/** Deterministic "random" in [0, 1) from an integer seed, so values stay stable between polls. */
function seeded(n) {
  const x = Math.sin(n * 12.9898) * 43_758.5453
  return x - Math.floor(x)
}

/** Grams used per day for the last `days` full days (oldest first, today excluded); only the last 3 have usage (15–19 g, rising to the newest), the rest `null`. */
export function buildUsageHistory(days = 30) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const history = Array.from({ length: days }, (_, i) => {
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - (days - i))
    const dayNumber = Math.floor(date.getTime() / DAY)
    const usedG = 15 + seeded(dayNumber) * 4
    const isoDate = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
    return { date: isoDate, usedG: i < days - USAGE_DAYS ? null : Math.round(usedG) }
  })
  const recent = history.slice(-USAGE_DAYS)
  const rising = recent.map((d) => d.usedG).sort((a, b) => a - b)
  recent.forEach((d, i) => {
    d.usedG = rising[i]
  })
  return history
}
