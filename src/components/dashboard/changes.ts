import { formatDuration } from "@/lib/durations"
import { formatNumber } from "@/lib/utils"

// How a number changed since the period before. Null when there's nothing to
// compare with, or when it's the same.
export type Change = {
  direction: "up" | "down"
  // Up isn't always good: a longer wait is worse
  isGood: boolean
  text: string
}

export const compareCounts = (
  current: number,
  previous: number
): Change | null => {
  if (previous === 0 || current === previous) return null
  const isUp = current > previous
  const percent = Math.round((Math.abs(current - previous) / previous) * 100)

  return {
    direction: isUp ? "up" : "down",
    isGood: isUp,
    text: percent === 0 ? "<1%" : `${formatNumber(percent)}%`
  }
}

export const toPercent = (rate: number) => Math.round(rate * 100)

export const compareRates = (
  current: number | null,
  previous: number | null
): Change | null => {
  if (current === null || previous === null) return null
  const points = toPercent(current) - toPercent(previous)
  if (points === 0) return null

  return {
    direction: points > 0 ? "up" : "down",
    isGood: points > 0,
    text: `${Math.abs(points)} pts`
  }
}

export const compareWaits = (
  current: number | null,
  previous: number | null
): Change | null => {
  if (current === null || previous === null) return null
  const difference = Math.abs(current - previous)
  if (difference < 60_000) return null

  return {
    direction: current > previous ? "up" : "down",
    isGood: current < previous,
    text: formatDuration(difference)
  }
}
