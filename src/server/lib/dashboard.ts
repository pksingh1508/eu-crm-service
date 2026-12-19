import { type DashboardRange, getDashboardRange } from "@/lib/dashboard"
import { DAY_MS, startOfRange } from "@/lib/dates"

// Shared by the dashboards of administrators and team members

const HOUR_MS = 3_600_000

type Row = { created_at: string }

export type ChartBucket = {
  // The first and last day, such as "2026-12-19", in UTC like every other date
  // in the app
  from: string
  to: string
  // What the chart is about, the same for the period before, and something
  // else to compare it with
  main: number
  previous: number
  other: number
}

// The hour a lead came in (hours since 1970) and how many came in that hour.
// The browser turns it into the viewer's own time.
export type HourCount = [hour: number, count: number]

export const timeOf = (row: Row) => new Date(row.created_at).getTime()

const toDay = (time: number) => new Date(time).toISOString().slice(0, 10)

// The chosen days, and the same number of days before, up to the same time of
// day
export const getPeriod = (range: DashboardRange) => {
  const { days, bucketDays } = getDashboardRange(range)
  const now = Date.now()
  const length = days * DAY_MS
  const start = startOfRange(days, now).getTime()
  const previousEnd = now - length

  return {
    days,
    bucketDays,
    now,
    start,
    previousStart: start - length,
    previousEnd,
    isCurrent: (row: Row) => timeOf(row) >= start,
    isPrevious: (row: Row) => timeOf(row) < previousEnd
  }
}

export const createBuckets = (
  {
    days,
    bucketDays,
    start,
    previousStart
  }: ReturnType<typeof getPeriod>,
  rows: { main: Row[]; previous: Row[]; other: Row[] }
) => {
  const buckets: ChartBucket[] = Array.from(
    { length: days / bucketDays },
    (_, index) => {
      const from = start + index * bucketDays * DAY_MS
      return {
        from: toDay(from),
        to: toDay(from + (bucketDays - 1) * DAY_MS),
        main: 0,
        previous: 0,
        other: 0
      }
    }
  )

  for (const key of ["main", "previous", "other"] as const) {
    const from = key === "previous" ? previousStart : start

    rows[key].forEach((row) => {
      const index = Math.floor((timeOf(row) - from) / (bucketDays * DAY_MS))
      if (buckets[index]) buckets[index][key] += 1
    })
  }

  return buckets
}

export const countHours = (rows: Row[]): HourCount[] => {
  const hours = new Map<number, number>()
  rows.forEach((row) => {
    const hour = Math.floor(timeOf(row) / HOUR_MS)
    hours.set(hour, (hours.get(hour) ?? 0) + 1)
  })
  return Array.from(hours)
}

// The middle value: a few very old leads don't change it
export const median = (values: number[]) => {
  if (values.length === 0) return null
  const sorted = values.toSorted((a, b) => a - b)
  const middle = Math.floor(sorted.length / 2)
  return sorted.length % 2
    ? sorted[middle]
    : (sorted[middle - 1] + sorted[middle]) / 2
}

// "Anna" for "Anna Nowak"
export const getFirstName = (fullName: string | null | undefined) =>
  fullName?.trim().split(/\s+/)[0] || null
