// Shared by the server (data fetching) and the browser (filters, pagination),
// so this file must not import anything server-only.

import {
  EMAIL_ACTIVITY_RANGES,
  UUID_PATTERN,
  type EmailActivityRange
} from "./email-activity"
import {
  buildListHref,
  DEFAULT_PAGE_SIZE,
  firstValue,
  parseOption,
  parsePage,
  parsePageSize,
  parseQuery,
  type ListParams,
  type RawSearchParams
} from "./list-params"

export const LEAD_STATUS_FILTERS = ["all", "new", "email-send"] as const
export type LeadStatusFilter = (typeof LEAD_STATUS_FILTERS)[number]

const statusLabels: Record<string, string> = {
  new: "New",
  "email-send": "Email sent"
}

export const getLeadStatusLabel = (status: string | null) =>
  !status
    ? "Unknown"
    : statusLabels[status] ??
      status.charAt(0).toUpperCase() + status.slice(1).replace(/[-_]/g, " ")

export const LEAD_SORTS = [
  { value: "newest", label: "Newest first" },
  { value: "waiting", label: "Waiting longest" },
  { value: "name", label: "Name A–Z" }
] as const
export type LeadSort = (typeof LEAD_SORTS)[number]["value"]

export type LeadsSearchParams = {
  query: string
  status: LeadStatusFilter
  range: EmailActivityRange
  sort: LeadSort
  page: number
  pageSize: number
}

export const LEADS_PATH = "/admin/leads"

export const LEADS_DEFAULTS: LeadsSearchParams = {
  query: "",
  status: "all",
  range: "all",
  sort: "newest",
  page: 1,
  pageSize: DEFAULT_PAGE_SIZE
}

export const parseLeadsSearchParams = (
  raw: RawSearchParams
): LeadsSearchParams => ({
  query: parseQuery(raw.query),
  status: parseOption(raw.status, LEAD_STATUS_FILTERS, "all"),
  range: parseOption(
    raw.range,
    EMAIL_ACTIVITY_RANGES.map((range) => range.value),
    "all"
  ),
  sort: parseOption(
    raw.sort,
    LEAD_SORTS.map((sort) => sort.value),
    "newest"
  ),
  page: parsePage(raw.page),
  pageSize: parsePageSize(raw.pageSize)
})

// The admin list can also be filtered by sender
export type AdminLeadsSearchParams = LeadsSearchParams & {
  // The user id of the person who sent the last email, or "all"
  sender: string
}

export const ADMIN_LEADS_DEFAULTS: AdminLeadsSearchParams = {
  ...LEADS_DEFAULTS,
  sender: "all"
}

export const parseAdminLeadsSearchParams = (
  raw: RawSearchParams
): AdminLeadsSearchParams => {
  const sender = firstValue(raw.sender) ?? ""

  return {
    ...parseLeadsSearchParams(raw),
    sender: UUID_PATTERN.test(sender) ? sender.toLowerCase() : "all"
  }
}

export const buildLeadsHref = (params: Partial<AdminLeadsSearchParams>) =>
  buildListHref(LEADS_PATH, params as ListParams, ADMIN_LEADS_DEFAULTS)

// The same leads as a file
export const buildLeadsExportHref = (params: AdminLeadsSearchParams) =>
  buildListHref(
    "/api/admin/leads/export",
    { ...params, page: ADMIN_LEADS_DEFAULTS.page, pageSize: ADMIN_LEADS_DEFAULTS.pageSize },
    ADMIN_LEADS_DEFAULTS
  )

// How long a new lead has been waiting for its first email
const DAY_HOURS = 24
export const LATE_AFTER_HOURS = DAY_HOURS

export type LeadWait = "fresh" | "late" | "overdue"

export const getLeadWait = (waitingSince: string): LeadWait => {
  const hours = (Date.now() - new Date(waitingSince).getTime()) / 3_600_000
  if (hours < LATE_AFTER_HOURS) return "fresh"
  return hours < 3 * DAY_HOURS ? "late" : "overdue"
}

export type LeadDates = {
  status: string | null
  created_at: string
  updated_at: string
}

// Filling in the form again makes a lead new again and changes updated_at;
// nothing else changes a lead that's still new. Within a minute it's most
// likely a double click.
export const hasAppliedAgain = ({
  status,
  created_at,
  updated_at
}: LeadDates) =>
  status === "new" &&
  new Date(updated_at).getTime() - new Date(created_at).getTime() >= 60_000

// Sent in the browser when a lead was emailed, so the count in the sidebar
// follows
export const LEADS_CHANGED_EVENT = "leads-changed"

// The admin list with one lead opened next to it
export const buildLeadPanelHref = (leadId: string) =>
  `${LEADS_PATH}?lead=${leadId}`

// A team member's list ("My leads") uses the same search params
export const TEAM_LEADS_PATH = "/team/leads"

export const buildTeamLeadsHref = (params: Partial<LeadsSearchParams>) =>
  buildListHref(TEAM_LEADS_PATH, params as ListParams, LEADS_DEFAULTS)
