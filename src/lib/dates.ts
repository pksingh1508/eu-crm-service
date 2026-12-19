import { formatDistanceToNowStrict } from "date-fns"

export const DAY_MS = 86_400_000

// The start of today in UTC, like every other date in the app
export const startOfUtcDay = (time = Date.now()) =>
  Math.floor(time / DAY_MS) * DAY_MS

// "7 days" is today and the 6 days before it, on every page
export const startOfRange = (days: number, now = Date.now()) =>
  new Date(startOfUtcDay(now) - (days - 1) * DAY_MS)

const utcDateTime = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "UTC"
})

// "5 minutes ago". Only use this on the server: "now" differs in the browser,
// which would make the page flicker when it loads.
export const formatTimeAgo = (date: string | Date) =>
  formatDistanceToNowStrict(new Date(date), {
    addSuffix: true,
    roundingMethod: "floor"
  })

// "24 Sept 2026, 08:30 UTC": the exact time, the same for every viewer
export const formatUtcDateTime = (date: string | Date) =>
  `${utcDateTime.format(new Date(date))} UTC`

// "2 days", for how long something has been going on. Rounded down, so it's a
// day only after 24 hours.
export const formatTimeSince = (date: string | Date) =>
  formatDistanceToNowStrict(new Date(date), { roundingMethod: "floor" })

const utcDay = new Intl.DateTimeFormat("en-GB", {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: "UTC"
})
const utcDayWithYear = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC"
})

// "Today", "Yesterday" or "Monday 14 December", for headings in a list
export const formatUtcDay = (date: string | Date) => {
  const time = new Date(date).getTime()
  const daysAgo = Math.round((startOfUtcDay() - startOfUtcDay(time)) / DAY_MS)

  if (daysAgo === 0) return "Today"
  if (daysAgo === 1) return "Yesterday"
  return (daysAgo < 300 ? utcDay : utcDayWithYear).format(time)
}
