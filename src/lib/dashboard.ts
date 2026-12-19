// Shared by the server (data fetching) and the browser (the date switch), so
// this file must not import anything server-only.

import { parseOption, type RawSearchParams } from "./list-params"

// `bucketDays` is how many days each bar of the chart covers
export const DASHBOARD_RANGES = [
  { value: "7d", label: "7 days", days: 7, bucketDays: 1 },
  { value: "30d", label: "30 days", days: 30, bucketDays: 1 },
  { value: "90d", label: "90 days", days: 90, bucketDays: 3 }
] as const

export type DashboardRange = (typeof DASHBOARD_RANGES)[number]["value"]
export type DashboardSearchParams = { range: DashboardRange }

export const ADMIN_DASHBOARD_PATH = "/admin"
export const TEAM_DASHBOARD_PATH = "/team"
export const DASHBOARD_DEFAULTS: DashboardSearchParams = { range: "7d" }

export const parseDashboardSearchParams = (
  raw: RawSearchParams
): DashboardSearchParams => ({
  range: parseOption(
    raw.range,
    DASHBOARD_RANGES.map((range) => range.value),
    DASHBOARD_DEFAULTS.range
  )
})

export const getDashboardRange = (value: DashboardRange) =>
  DASHBOARD_RANGES.find((range) => range.value === value) ?? DASHBOARD_RANGES[0]
