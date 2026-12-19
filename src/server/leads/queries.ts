import {
  LATE_AFTER_HOURS,
  type AdminLeadsSearchParams,
  type LeadsSearchParams
} from "@/lib/leads"
import { getSupabaseAdminClient } from "@/lib/supabase/admin"
import { getRangeStart } from "@/server/email-activity/queries"
import { fetchAll, PAGE_SIZE } from "@/server/lib/fetch-all"
import { containsAny } from "@/server/lib/postgrest"

type LeadRow = {
  id: string
  name: string
  email: string | null
  phone: string | null
  company: string | null
  message: string | null
  status: string | null
  send_by: string | null
  created_at: string
  updated_at: string
}

// The message is cut to a preview, and "Sent by" is a name when it's known
export type LeadListItem = LeadRow

const LEAD_COLUMNS =
  "id, name, email, phone, company, message, status, send_by, created_at, updated_at"

const PREVIEW_LENGTH = 140

// "All" lists new leads first, then the ones that were emailed, then any other
// status. Each group is its own query, so no database change is needed for
// this order.
const STATUS_GROUPS = ["new", "email-send", "other"] as const
type StatusGroup = (typeof STATUS_GROUPS)[number]

// Supabase returns plain error objects; real errors keep the message and a
// stack trace in the server logs
const toError = (error: { message: string }) =>
  new Error(`Failed to load leads: ${error.message || "request failed"}`, {
    cause: error
  })

type Profile = { id: string; full_name: string | null; email: string }

const getProfiles = async () => {
  const { data, error } = await getSupabaseAdminClient()
    .from("profiles")
    .select("id, full_name, email")
    .order("full_name")

  if (error) throw toError(error)
  return (data ?? []) as Profile[]
}

const toListItem = (
  lead: LeadRow,
  names = new Map<string, string>()
): LeadListItem => ({
  ...lead,
  message:
    lead.message?.replace(/\s+/g, " ").trim().slice(0, PREVIEW_LENGTH) || null,
  send_by: lead.send_by ? names.get(lead.send_by) ?? lead.send_by : null
})

const namesByEmail = (profiles: Profile[]) =>
  new Map(
    profiles.map((profile) => [
      profile.email,
      profile.full_name || profile.email
    ])
  )

type LeadFilters = Pick<LeadsSearchParams, "query" | "range"> & {
  // Email address of the sender; null for everyone
  sentBy: string | null
}

const selectGroup = (
  group: StatusGroup,
  { query, range, sentBy }: LeadFilters,
  options: { head?: boolean; count?: "exact" }
) => {
  const builder = getSupabaseAdminClient()
    .from("leads")
    .select(options.head ? "id" : LEAD_COLUMNS, options)
  let inGroup =
    group === "other"
      ? builder.not("status", "in", "(new,email-send)")
      : builder.eq("status", group)
  const since = getRangeStart(range)

  if (since) inGroup = inGroup.gte("created_at", since.toISOString())
  if (sentBy) inGroup = inGroup.eq("send_by", sentBy)

  return query
    ? inGroup.or(containsAny(["name", "email", "phone", "company"], query))
    : inGroup
}

const sortColumns = {
  newest: { column: "created_at", ascending: false },
  // Filling in the form again starts the wait again, which changes updated_at
  waiting: { column: "updated_at", ascending: true },
  name: { column: "name", ascending: true },
  // The last change first: a lead that fills in the form again, or was just
  // emailed, is back at the top
  latest: { column: "updated_at", ascending: false }
} as const

type Sort = keyof typeof sortColumns

const selectSortedGroup = (
  group: StatusGroup,
  filters: LeadFilters,
  sort: Sort,
  options: { count?: "exact" } = {}
) => {
  const { column, ascending } = sortColumns[sort]

  return (
    selectGroup(group, filters, options)
      .order(column, { ascending })
      // Tie-breaker, so rows with the same value never move between pages
      .order("id", { ascending: false })
  )
}

const getFilters = (
  { query, range, sender }: AdminLeadsSearchParams,
  profiles: Profile[]
): LeadFilters => ({
  query,
  range,
  // Someone who's gone matches nothing, rather than everyone
  sentBy:
    sender === "all"
      ? null
      : profiles.find((profile) => profile.id === sender)?.email ?? "unknown"
})

type PageOptions = {
  // The groups on the list, in order
  groups: StatusGroup[]
  // Every group that's counted for the status tabs
  countedGroups: readonly StatusGroup[]
  filtersFor: (group: StatusGroup) => LeadFilters
  sort: Sort
  page: number
  pageSize: number
}

// One page of a list that shows its groups one after the other
const getGroupedPage = async ({
  groups,
  countedGroups,
  filtersFor,
  sort,
  page,
  pageSize
}: PageOptions) => {
  const offset = (page - 1) * pageSize

  const countGroup = async (group: StatusGroup) => {
    const { count, error } = await selectGroup(group, filtersFor(group), {
      count: "exact",
      head: true
    })

    if (error) throw toError(error)
    return count ?? 0
  }

  const fetchGroup = async (group: StatusGroup, from: number, to: number) => {
    const { data, error } = await selectSortedGroup(
      group,
      filtersFor(group),
      sort
    ).range(from, to)

    if (error) throw toError(error)
    return (data ?? []) as unknown as LeadRow[]
  }

  // The counts (also used by the status tabs) and the first group's rows are
  // fetched together; a page inside the first group needs nothing more.
  const [counts, firstGroupLeads] = await Promise.all([
    Promise.all(countedGroups.map(countGroup)),
    fetchGroup(groups[0], offset, offset + pageSize - 1)
  ])

  const groupCounts: Record<StatusGroup, number> = {
    new: 0,
    "email-send": 0,
    other: 0
  }
  countedGroups.forEach((group, index) => {
    groupCounts[group] = counts[index]
  })
  const total = groups.reduce((sum, group) => sum + groupCounts[group], 0)

  // Fill the rest of the page from the following groups, in order
  const remaining: { group: StatusGroup; from: number; to: number }[] = []
  let groupStart = groupCounts[groups[0]]

  for (const group of groups.slice(1)) {
    const from = Math.max(0, offset - groupStart)
    const to = Math.min(groupCounts[group], offset + pageSize - groupStart) - 1

    if (to >= from) remaining.push({ group, from, to })
    groupStart += groupCounts[group]
  }

  const remainingLeads = await Promise.all(
    remaining.map(({ group, from, to }) => fetchGroup(group, from, to))
  )

  return {
    rows: [...firstGroupLeads, ...remainingLeads.flat()],
    total,
    pageCount: Math.max(1, Math.ceil(total / pageSize)),
    statusCounts: {
      all: counts.reduce((sum, count) => sum + count, 0),
      new: groupCounts.new,
      "email-send": groupCounts["email-send"]
    }
  }
}

const groupsFor = (status: AdminLeadsSearchParams["status"]): StatusGroup[] =>
  status === "all" ? [...STATUS_GROUPS] : [status]

export const getLeadsPage = async (params: AdminLeadsSearchParams) => {
  const profiles = await getProfiles()
  const filters = getFilters(params, profiles)
  const { rows, ...page } = await getGroupedPage({
    groups: groupsFor(params.status),
    countedGroups: STATUS_GROUPS,
    filtersFor: () => filters,
    sort: params.sort,
    page: params.page,
    pageSize: params.pageSize
  })
  const names = namesByEmail(profiles)

  return {
    ...page,
    leads: rows.map((lead) => toListItem(lead, names)),
    senders: profiles.map((profile) => ({
      id: profile.id,
      name: profile.full_name || profile.email
    }))
  }
}

const TEAM_STATUS_GROUPS = ["new", "email-send"] as const

// A team member's leads: every new lead (waiting for a first email), then the
// leads they emailed
export const getTeamLeadsPage = async (
  { query, range, status, sort, page, pageSize }: LeadsSearchParams,
  // The team member's email address, which is saved as "Sent by"
  sentBy: string | null
) => {
  const { rows, ...result } = await getGroupedPage({
    groups: status === "all" ? [...TEAM_STATUS_GROUPS] : [status],
    countedGroups: TEAM_STATUS_GROUPS,
    filtersFor: (group) => ({
      query,
      range,
      // Without an email address there are no emails of theirs to match
      sentBy: group === "new" ? null : sentBy || "unknown"
    }),
    sort: sort === "newest" ? "latest" : sort,
    page,
    pageSize
  })

  return { ...result, leads: rows.map((lead) => toListItem(lead)) }
}

// Every lead that matches the filters, in the order of the list
export const getLeadsForExport = async (params: AdminLeadsSearchParams) => {
  const filters = getFilters(params, await getProfiles())
  const groups = await Promise.all(
    groupsFor(params.status).map((group) =>
      fetchAll<LeadRow>(
        (offset) =>
          selectSortedGroup(group, filters, params.sort, {
            count: offset ? undefined : "exact"
          }).range(offset, offset + PAGE_SIZE - 1) as unknown as PromiseLike<{
            data: LeadRow[] | null
            count: number | null
            error: { message: string } | null
          }>
      )
    )
  )

  // Half a file would look complete, so any problem stops the export
  return groups.flatMap(({ data, error }) => {
    if (error) throw toError(error)
    return data
  })
}

// How many leads wait for a first email
export const countNewLeads = () =>
  getSupabaseAdminClient()
    .from("leads")
    .select("id", { head: true, count: "exact" })
    .eq("status", "new")

// The ones that have waited too long. A lead that fills in the form again
// starts waiting again, which changes updated_at.
export const countLateLeads = () =>
  countNewLeads().lt(
    "updated_at",
    new Date(Date.now() - LATE_AFTER_HOURS * 3_600_000).toISOString()
  )

// The newest leads of any status, for the admin dashboard
export const getLatestLeads = async (limit: number) => {
  const { data, error } = await getSupabaseAdminClient()
    .from("leads")
    .select(LEAD_COLUMNS)
    .order("created_at", { ascending: false })
    .limit(limit)

  return {
    data: ((data ?? []) as LeadRow[]).map((lead) => toListItem(lead)),
    error
  }
}

// The latest leads without an email, for the team dashboard
export const getWaitingLeads = async (limit: number) => {
  const { data, error } = await getSupabaseAdminClient()
    .from("leads")
    .select(LEAD_COLUMNS)
    .eq("status", "new")
    .order("updated_at", { ascending: false })
    .limit(limit)

  return {
    data: ((data ?? []) as LeadRow[]).map((lead) => toListItem(lead)),
    error
  }
}

export type RecentEmail = {
  id: string
  created_at: string
  subject: string | null
  lead: LeadListItem | null
}

// The last emails someone sent, with the leads they went to
export const getRecentEmailsBy = async (userId: string, limit: number) => {
  const { data, error } = await getSupabaseAdminClient()
    .from("lead_events")
    // Only the subject from the payload, which also holds the email's HTML
    .select(
      `id, created_at, subject:payload->>subject, lead:lead_id(${LEAD_COLUMNS})`
    )
    .eq("event_type", "email_sent")
    .eq("actor_id", userId)
    .order("created_at", { ascending: false })
    .limit(limit)

  return {
    data: ((data ?? []) as unknown as RecentEmail[]).map((email) => ({
      ...email,
      lead: email.lead ? toListItem(email.lead) : null
    })),
    error
  }
}
