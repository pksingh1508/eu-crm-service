const MINUTE_MS = 60_000
const HOUR_MS = 60 * MINUTE_MS
const DAY_MS = 24 * HOUR_MS

const oneDecimal = (value: number) =>
  value.toLocaleString("en-US", { maximumFractionDigits: 1 })

// "42 min", "3.5 h" or "4.2 days"
export const formatDuration = (ms: number) => {
  if (ms < HOUR_MS) return `${Math.max(1, Math.round(ms / MINUTE_MS))} min`
  if (ms < 2 * DAY_MS) return `${oneDecimal(ms / HOUR_MS)} h`
  return `${oneDecimal(ms / DAY_MS)} days`
}
