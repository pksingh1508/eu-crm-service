import type { DashboardRange } from "@/lib/dashboard"
import { getSupabaseAdminClient } from "@/lib/supabase/admin"
import {
  countLateLeads,
  countNewLeads,
  getLatestLeads
} from "@/server/leads/queries"
import {
  countHours,
  createBuckets,
  getFirstName,
  getPeriod,
  median,
  timeOf
} from "@/server/lib/dashboard"
import { fetchAll, PAGE_SIZE } from "@/server/lib/fetch-all"

export const RECENT_LEADS_LIMIT = 6
export const TEAM_ACTIVITY_LIMIT = 5

export type SenderActivity = {
  // Null for emails without a (current) user on record
  id: string | null
  name: string
  count: number
}

type LeadRow = { id: string; created_at: string }
type EmailRow = {
  actor_id: string | null
  lead_id: string | null
  created_at: string
}

// How quickly a group of leads got a first email, judged at one moment. The
// period before is judged at its own end, so it has no head start.
const getResponse = (
  leads: LeadRow[],
  firstEmails: Map<string, number>,
  judgedAt: number
) => {
  const waits = leads.flatMap((lead) => {
    const emailedAt = firstEmails.get(lead.id)
    return emailedAt !== undefined && emailedAt <= judgedAt
      ? [Math.max(0, emailedAt - timeOf(lead))]
      : []
  })

  return {
    emailedRate: leads.length > 0 ? waits.length / leads.length : null,
    responseMs: median(waits)
  }
}

export const getAdminDashboard = async (
  rangeValue: DashboardRange,
  userId: string | null
) => {
  const supabase = getSupabaseAdminClient()
  const period = getPeriod(rangeValue)
  const since = new Date(period.previousStart).toISOString()

  const results = await Promise.all([
    fetchAll<LeadRow>((offset) =>
      supabase
        .from("leads")
        .select("id, created_at", { count: offset ? undefined : "exact" })
        .gte("created_at", since)
        .order("created_at")
        .order("id")
        .range(offset, offset + PAGE_SIZE - 1)
    ),
    fetchAll<EmailRow>((offset) =>
      supabase
        .from("lead_events")
        .select("actor_id, lead_id, created_at", {
          count: offset ? undefined : "exact"
        })
        .eq("event_type", "email_sent")
        .gte("created_at", since)
        .order("created_at")
        .order("id")
        .range(offset, offset + PAGE_SIZE - 1)
    ),
    countNewLeads(),
    countLateLeads(),
    supabase
      .from("profiles")
      .select("id, full_name, email, role, workspace_email_id"),
    supabase
      .from("workspace_emails")
      .select("id", { head: true, count: "exact" })
      .eq("is_active", false),
    getLatestLeads(RECENT_LEADS_LIMIT)
  ])

  results.forEach(({ error }) => {
    if (error) console.error("[admin-dashboard] failed to load data", error)
  })

  const [allLeads, allEmails, waiting, late, profiles, inactive, recentLeads] =
    results

  const leads = allLeads.data.filter(period.isCurrent)
  const previousLeads = allLeads.data.filter(period.isPrevious)
  const emails = allEmails.data.filter(period.isCurrent)
  const previousEmails = allEmails.data.filter(period.isPrevious)

  // Sorted by time, so the first one found is the first email
  const firstEmails = new Map<string, number>()
  allEmails.data.forEach((email) => {
    if (email.lead_id && !firstEmails.has(email.lead_id)) {
      firstEmails.set(email.lead_id, timeOf(email))
    }
  })

  const people = profiles.data ?? []
  const peopleById = new Map(people.map((person) => [person.id, person]))
  const counts = new Map<string | null, number>()
  emails.forEach(({ actor_id }) => {
    const id = actor_id && peopleById.has(actor_id) ? actor_id : null
    counts.set(id, (counts.get(id) ?? 0) + 1)
  })
  const senders: SenderActivity[] = Array.from(counts, ([id, count]) => {
    const person = id ? peopleById.get(id) : undefined
    return {
      id,
      name: person?.full_name || person?.email || "Unknown sender",
      count
    }
  }).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))

  const team = people.filter((person) => person.role === "team")
  const me = userId ? peopleById.get(userId) : undefined

  return {
    // Some numbers are missing or too low
    isIncomplete: results.some(({ error }) => error),
    firstName: getFirstName(me?.full_name),
    days: period.days,
    leads: leads.length,
    previousLeads: previousLeads.length,
    emails: emails.length,
    previousEmails: previousEmails.length,
    waiting: waiting.count ?? 0,
    response: getResponse(leads, firstEmails, period.now),
    previousResponse: getResponse(
      previousLeads,
      firstEmails,
      period.previousEnd
    ),
    attention: {
      lateLeads: late.count ?? 0,
      membersWithoutMailbox: team.filter((person) => !person.workspace_email_id)
        .length,
      inactiveMailboxes: inactive.count ?? 0
    },
    buckets: createBuckets(period, {
      main: leads,
      previous: previousLeads,
      other: emails
    }),
    hours: countHours(leads),
    senders,
    teamSize: team.length,
    quietMembers: team.filter((person) => !counts.has(person.id)).length,
    recentLeads: recentLeads.data
  }
}

export type AdminDashboard = Awaited<ReturnType<typeof getAdminDashboard>>
