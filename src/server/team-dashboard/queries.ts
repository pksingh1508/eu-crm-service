import type { DashboardRange } from "@/lib/dashboard"
import { getSupabaseAdminClient } from "@/lib/supabase/admin"
import {
  countLateLeads,
  countNewLeads,
  getRecentEmailsBy,
  getWaitingLeads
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
import { getMailboxProblem } from "@/server/workspace-emails/queries"

export const QUEUE_LIMIT = 5
export const RECENT_EMAILS_LIMIT = 6

type EmailRow = {
  lead_id: string | null
  created_at: string
  lead: { created_at: string } | null
}

const getProfile = async (userId: string) => {
  const { data, error } = await getSupabaseAdminClient()
    .from("profiles")
    .select("full_name, workspace_email_id")
    .eq("id", userId)
    .maybeSingle()

  if (error) return { firstName: null, mailboxProblem: null, error }

  const mailbox = await getMailboxProblem(data?.workspace_email_id ?? null)
  return {
    firstName: getFirstName(data?.full_name),
    mailboxProblem: mailbox.problem,
    error: mailbox.error
  }
}

// How long leads that came in during a period waited for this person's first
// email, up to the end of that period
const getResponseMs = (emails: EmailRow[], from: number, to: number) => {
  const waits = new Map<string, number>()

  // Sorted by time, so the first one found is the first email
  emails.forEach((email) => {
    if (!email.lead_id || !email.lead || waits.has(email.lead_id)) return
    const addedAt = timeOf(email.lead)
    const emailedAt = timeOf(email)
    if (addedAt < from || emailedAt > to) return
    waits.set(email.lead_id, Math.max(0, emailedAt - addedAt))
  })

  return median(Array.from(waits.values()))
}

// One team member's own emails, and the new leads that the whole team shares
export const getTeamDashboard = async (
  range: DashboardRange,
  userId: string
) => {
  const supabase = getSupabaseAdminClient()
  const period = getPeriod(range)

  const results = await Promise.all([
    fetchAll<EmailRow>(
      (offset) =>
        supabase
          .from("lead_events")
          .select("lead_id, created_at, lead:lead_id(created_at)", {
            count: offset ? undefined : "exact"
          })
          .eq("event_type", "email_sent")
          .eq("actor_id", userId)
          .gte("created_at", new Date(period.previousStart).toISOString())
          .order("created_at")
          .order("id")
          .range(offset, offset + PAGE_SIZE - 1) as unknown as PromiseLike<{
          data: EmailRow[] | null
          count: number | null
          error: { message: string } | null
        }>
    ),
    fetchAll<{ created_at: string }>((offset) =>
      supabase
        .from("leads")
        .select("created_at", { count: offset ? undefined : "exact" })
        .gte("created_at", new Date(period.start).toISOString())
        .order("created_at")
        .order("id")
        .range(offset, offset + PAGE_SIZE - 1)
    ),
    countNewLeads(),
    countLateLeads(),
    supabase
      .from("lead_events")
      .select("id", { head: true, count: "exact" })
      .eq("event_type", "email_sent")
      .eq("actor_id", userId),
    getProfile(userId),
    getWaitingLeads(QUEUE_LIMIT),
    getRecentEmailsBy(userId, RECENT_EMAILS_LIMIT)
  ])

  results.forEach(({ error }) => {
    if (error) console.error("[team-dashboard] failed to load data", error)
  })

  const [
    allEmails,
    newLeads,
    waiting,
    late,
    allTime,
    profile,
    queue,
    recentEmails
  ] = results
  const emails = allEmails.data.filter(period.isCurrent)
  const previousEmails = allEmails.data.filter(period.isPrevious)

  return {
    // Some numbers are missing or too low
    isIncomplete: results.some(({ error }) => error),
    firstName: profile.firstName,
    mailboxProblem: profile.mailboxProblem,
    days: period.days,
    emails: emails.length,
    previousEmails: previousEmails.length,
    allTimeEmails: allTime.count ?? 0,
    waiting: waiting.count ?? 0,
    lateLeads: late.count ?? 0,
    responseMs: getResponseMs(allEmails.data, period.start, period.now),
    previousResponseMs: getResponseMs(
      allEmails.data,
      period.previousStart,
      period.previousEnd
    ),
    buckets: createBuckets(period, {
      main: emails,
      previous: previousEmails,
      other: newLeads.data
    }),
    hours: countHours(newLeads.data),
    queue: queue.data,
    recentEmails: recentEmails.data
  }
}

export type TeamDashboard = Awaited<ReturnType<typeof getTeamDashboard>>
