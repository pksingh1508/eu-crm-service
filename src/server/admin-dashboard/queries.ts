import { getSupabaseAdminClient } from "@/lib/supabase/admin"

const DAY_MS = 86_400_000

export const CHART_DAYS = 14
export const RECENT_LEADS_LIMIT = 8
export const TEAM_ACTIVITY_LIMIT = 8

export type DayCount = {
  // "2026-12-19", a UTC day like every other date in the app
  day: string
  count: number
}

export type SenderActivity = {
  // Null when the email has no sender on record
  id: string | null
  name: string
  email: string | null
  count: number
}

export type RecentLead = {
  id: string
  name: string
  email: string | null
  status: string
  created_at: string
}

type ProfileRow = {
  id: string
  full_name: string | null
  email: string | null
  role: string | null
}

type Page<Row> = {
  data: Row[] | null
  count: number | null
  error: { message: string } | null
}

// Supabase returns a limited number of rows per request (1,000 by default).
// This asks again until it has them all, so busy weeks aren't cut short.
const fetchAll = async <Row>(
  fetchFrom: (offset: number) => PromiseLike<Page<Row>>
) => {
  const rows: Row[] = []

  while (true) {
    const { data, count, error } = await fetchFrom(rows.length)
    if (error) return { data: rows, error }

    rows.push(...(data ?? []))
    if (!data?.length || rows.length >= (count ?? 0)) {
      return { data: rows, error: null }
    }
  }
}

const PAGE_SIZE = 1000

const countPerDay = (dates: string[], firstDay: number): DayCount[] => {
  const counts = new Map<string, number>()
  dates.forEach((date) => {
    const day = new Date(date).toISOString().slice(0, 10)
    counts.set(day, (counts.get(day) ?? 0) + 1)
  })

  return Array.from({ length: CHART_DAYS }, (_, index) => {
    const day = new Date(firstDay + index * DAY_MS).toISOString().slice(0, 10)
    return { day, count: counts.get(day) ?? 0 }
  })
}

// Everyone on the team, including those who sent nothing, plus anyone else who
// did (such as an admin), with the most emails first
const countPerSender = (
  actorIds: (string | null)[],
  profiles: ProfileRow[]
): SenderActivity[] => {
  const counts = new Map<string | null, number>(
    profiles
      .filter((profile) => profile.role === "team")
      .map((profile) => [profile.id, 0])
  )
  actorIds.forEach((id) => counts.set(id, (counts.get(id) ?? 0) + 1))

  const profilesById = new Map(profiles.map((profile) => [profile.id, profile]))

  return Array.from(counts, ([id, count]) => {
    const profile = id ? profilesById.get(id) : undefined
    return {
      id,
      name: profile?.full_name || profile?.email || "Unknown sender",
      email: profile?.email ?? null,
      count
    }
  }).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
}

export const getAdminDashboard = async () => {
  const supabase = getSupabaseAdminClient()
  const now = Date.now()
  const weekAgo = new Date(now - 7 * DAY_MS).toISOString()
  const twoWeeksAgo = new Date(now - 14 * DAY_MS).toISOString()
  const firstChartDay =
    Math.floor(now / DAY_MS) * DAY_MS - (CHART_DAYS - 1) * DAY_MS

  const countLeads = () =>
    supabase.from("leads").select("id", { head: true, count: "exact" })

  const countEmails = () =>
    supabase
      .from("lead_events")
      .select("id", { head: true, count: "exact" })
      .eq("event_type", "email_sent")

  const results = await Promise.all([
    countLeads(),
    countLeads().eq("status", "new"),
    countLeads().gte("created_at", weekAgo),
    countLeads().gte("created_at", twoWeeksAgo).lt("created_at", weekAgo),
    fetchAll<{ created_at: string }>((offset) =>
      supabase
        .from("leads")
        .select("created_at", { count: "exact" })
        .gte("created_at", new Date(firstChartDay).toISOString())
        .order("created_at")
        .order("id")
        .range(offset, offset + PAGE_SIZE - 1)
    ),
    countEmails(),
    countEmails().gte("created_at", twoWeeksAgo).lt("created_at", weekAgo),
    fetchAll<{ actor_id: string | null }>((offset) =>
      supabase
        .from("lead_events")
        .select("actor_id", { count: "exact" })
        .eq("event_type", "email_sent")
        .gte("created_at", weekAgo)
        .order("created_at")
        .order("id")
        .range(offset, offset + PAGE_SIZE - 1)
    ),
    supabase
      .from("leads")
      .select("id, name, email, status, created_at")
      .order("created_at", { ascending: false })
      .limit(RECENT_LEADS_LIMIT),
    supabase.from("profiles").select("id, full_name, email, role")
  ])

  results.forEach(({ error }) => {
    if (error) {
      console.error("[admin-dashboard] failed to load data", error)
    }
  })

  const [
    totalLeads,
    waitingLeads,
    leadsThisWeek,
    leadsLastWeek,
    chartLeads,
    totalEmails,
    emailsLastWeek,
    emailsThisWeek,
    recentLeads,
    profiles
  ] = results

  return {
    totalLeads: totalLeads.count ?? 0,
    waitingLeads: waitingLeads.count ?? 0,
    leadsThisWeek: leadsThisWeek.count ?? 0,
    leadsLastWeek: leadsLastWeek.count ?? 0,
    leadsPerDay: countPerDay(
      chartLeads.data.map((lead) => lead.created_at),
      firstChartDay
    ),
    totalEmails: totalEmails.count ?? 0,
    emailsThisWeek: emailsThisWeek.data.length,
    emailsLastWeek: emailsLastWeek.count ?? 0,
    senders: countPerSender(
      emailsThisWeek.data.map((email) => email.actor_id),
      (profiles.data ?? []) as ProfileRow[]
    ),
    recentLeads: (recentLeads.data ?? []) as RecentLead[]
  }
}
