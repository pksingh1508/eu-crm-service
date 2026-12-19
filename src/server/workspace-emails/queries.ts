import { startOfRange } from "@/lib/dates"
import { getSupabaseAdminClient } from "@/lib/supabase/admin"

export type Mailbox = {
  id: string
  email: string
  displayName: string | null
  isActive: boolean
  createdAt: string
  // The Google account that was signed in, if it isn't the mailbox itself
  signedInAs: string | null
  // Names of the people who send from it
  usedBy: string[]
  // Emails sent from it, in total and in the last 7 days. Null if they
  // couldn't be counted.
  sentTotal: number | null
  sentThisWeek: number | null
}

// Newest first. Never returns the mailbox's Google tokens.
export const getMailboxes = async (): Promise<Mailbox[]> => {
  const supabase = getSupabaseAdminClient()

  const [mailboxes, assignments] = await Promise.all([
    supabase
      .from("workspace_emails")
      .select("id, email, display_name, is_active, created_at, google_account_id")
      .order("created_at", { ascending: false }),
    supabase
      .from("profiles")
      .select("full_name, email, workspace_email_id")
      .not("workspace_email_id", "is", null)
      .order("full_name")
  ])

  const error = mailboxes.error ?? assignments.error
  if (error) {
    throw new Error(`Failed to load mailboxes: ${error.message}`, {
      cause: error
    })
  }

  const countSent = async (mailboxId: string, since?: Date) => {
    const builder = supabase
      .from("lead_events")
      .select("id", { head: true, count: "exact" })
      .eq("event_type", "email_sent")
      .eq("workspace_email_id", mailboxId)
    const { count, error: countError } = await (since
      ? builder.gte("created_at", since.toISOString())
      : builder)

    if (countError) {
      console.error("[workspace-emails] failed to count emails", countError)
      return null
    }
    return count ?? 0
  }

  const rows = mailboxes.data ?? []
  const sentCounts = await Promise.all(
    rows.map((mailbox) =>
      Promise.all([
        countSent(mailbox.id),
        countSent(mailbox.id, startOfRange(7))
      ])
    )
  )

  return rows.map((mailbox, index) => ({
    id: mailbox.id,
    email: mailbox.email,
    displayName: mailbox.display_name,
    isActive: Boolean(mailbox.is_active),
    createdAt: mailbox.created_at,
    signedInAs:
      mailbox.google_account_id &&
      mailbox.google_account_id.toLowerCase() !== mailbox.email.toLowerCase()
        ? mailbox.google_account_id
        : null,
    usedBy: (assignments.data ?? [])
      .filter((profile) => profile.workspace_email_id === mailbox.id)
      .map((profile) => profile.full_name || profile.email),
    sentTotal: sentCounts[index][0],
    sentThisWeek: sentCounts[index][1]
  }))
}

export type MailboxProblem = "missing" | "inactive"

// Why someone can't send from their mailbox, or null when they can
export const getMailboxProblem = async (
  mailboxId: string | null
): Promise<{
  problem: MailboxProblem | null
  error: { message: string } | null
}> => {
  if (!mailboxId) return { problem: "missing", error: null }

  const { data, error } = await getSupabaseAdminClient()
    .from("workspace_emails")
    .select("is_active")
    .eq("id", mailboxId)
    .maybeSingle()

  if (error) return { problem: null, error }
  return { problem: data?.is_active ? null : "inactive", error: null }
}

export const mailboxProblemMessages: Record<MailboxProblem, string> = {
  missing: "You have no mailbox assigned yet. Please ask an administrator.",
  inactive: "Your mailbox is disconnected. Please ask an administrator."
}
