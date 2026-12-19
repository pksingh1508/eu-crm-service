import { getSupabaseAdminClient } from "@/lib/supabase/admin"

export type TeamMember = {
  id: string
  name: string
  email: string
  isAdmin: boolean
  mailboxId: string | null
}

export type MailboxOption = {
  id: string
  label: string
  isActive: boolean
}

export const getTeam = async (): Promise<{
  members: TeamMember[]
  mailboxes: MailboxOption[]
}> => {
  const supabase = getSupabaseAdminClient()

  const [profiles, mailboxes] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, email, full_name, role, workspace_email_id")
      .order("created_at", { ascending: true }),
    supabase
      .from("workspace_emails")
      .select("id, email, display_name, is_active")
      .order("email", { ascending: true })
  ])

  const error = profiles.error ?? mailboxes.error
  if (error) {
    throw new Error(`Failed to load the team: ${error.message}`, {
      cause: error
    })
  }

  return {
    members: (profiles.data ?? []).map((profile) => ({
      id: profile.id,
      name: profile.full_name || profile.email,
      email: profile.email,
      isAdmin: profile.role === "admin",
      mailboxId: profile.workspace_email_id
    })),
    mailboxes: (mailboxes.data ?? []).map((mailbox) => ({
      id: mailbox.id,
      label: mailbox.display_name
        ? `${mailbox.display_name} (${mailbox.email})`
        : mailbox.email,
      isActive: Boolean(mailbox.is_active)
    }))
  }
}
