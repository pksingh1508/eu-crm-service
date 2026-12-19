import { getSupabaseAdminClient } from "@/lib/supabase/admin"

export type TeamMember = {
  id: string
  name: string
  email: string
  isAdmin: boolean
  mailboxId: string | null
  lastEmailAt: string | null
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

  const getLastEmailAt = async (memberId: string) => {
    const { data, error: emailError } = await supabase
      .from("lead_events")
      .select("created_at")
      .eq("event_type", "email_sent")
      .eq("actor_id", memberId)
      .order("created_at", { ascending: false })
      .limit(1)

    if (emailError) {
      console.error("[team] failed to load the last email", emailError)
    }
    return data?.[0]?.created_at ?? null
  }

  const people = profiles.data ?? []
  const lastEmails = await Promise.all(
    people.map((person) => getLastEmailAt(person.id))
  )

  const members = people.map((profile, index) => ({
    id: profile.id,
    name: profile.full_name || profile.email,
    email: profile.email,
    isAdmin: profile.role === "admin",
    mailboxId: profile.workspace_email_id,
    lastEmailAt: lastEmails[index]
  }))

  const needsMailbox = (member: TeamMember) =>
    !member.isAdmin && !member.mailboxId

  return {
    // People who can't email leads yet come first
    members: [
      ...members.filter(needsMailbox),
      ...members.filter((member) => !needsMailbox(member))
    ],
    mailboxes: (mailboxes.data ?? []).map((mailbox) => ({
      id: mailbox.id,
      label: mailbox.display_name
        ? `${mailbox.display_name} (${mailbox.email})`
        : mailbox.email,
      isActive: Boolean(mailbox.is_active)
    }))
  }
}
