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

  return (mailboxes.data ?? []).map((mailbox) => ({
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
      .map((profile) => profile.full_name || profile.email)
  }))
}
