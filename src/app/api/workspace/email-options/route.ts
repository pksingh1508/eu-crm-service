import { NextResponse } from "next/server"

import { getSupabaseAdminClient } from "@/lib/supabase/admin"
import { apiError, privateHeaders, requireMember } from "@/server/auth/api"
import {
  getMailboxProblem,
  mailboxProblemMessages
} from "@/server/workspace-emails/queries"

// What someone needs to write to a lead: the templates, and for administrators
// the mailboxes they can choose from. Team members always use their own.
export const GET = async () => {
  const member = await requireMember()
  if (member.denied) return member.denied

  const supabase = getSupabaseAdminClient()
  const isAdmin = member.role === "admin"
  const [templates, mailboxes, mailbox] = await Promise.all([
    supabase
      .from("email_templates")
      .select("id, template_name, subject, body_html, body_text")
      .order("updated_at", { ascending: false }),
    isAdmin
      ? supabase
          .from("workspace_emails")
          .select("id, email, display_name")
          .eq("is_active", true)
          .order("email")
      : null,
    isAdmin ? null : getMailboxProblem(member.mailboxId)
  ])

  const error = templates.error ?? mailboxes?.error ?? mailbox?.error
  if (error) {
    console.error("[email-options] failed to load", error)
    return apiError("Unable to load the templates and mailboxes.", 500)
  }

  return NextResponse.json(
    {
      templates: (templates.data ?? []).map((template) => ({
        id: template.id,
        name: template.template_name,
        subject: template.subject,
        bodyHtml: template.body_html,
        bodyText: template.body_text
      })),
      mailboxes: mailboxes?.data?.map(({ id, email, display_name }) => ({
        id,
        label: display_name ? `${display_name} (${email})` : email
      })),
      // Their own mailbox, if they have one
      mailboxId: member.mailboxId,
      // Why they can't send anything right now
      blockedReason: mailbox?.problem
        ? mailboxProblemMessages[mailbox.problem]
        : null
    },
    { headers: privateHeaders }
  )
}
