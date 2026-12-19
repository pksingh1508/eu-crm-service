import Link from "next/link"
import { Mail } from "lucide-react"

import { getSupabaseServerClient } from "@/lib/supabase/server"
import { getTeam } from "@/server/team/queries"

import AddMemberDialog from "./ui/add-member-dialog"
import TeamHeader from "./ui/team-header"
import { TeamList } from "./ui/team-list"

const getCurrentUserId = async () => {
  const supabase = await getSupabaseServerClient()
  const { data } = await supabase.auth.getUser()
  return data.user?.id ?? null
}

const TeamPage = async () => {
  // Errors are shown by error.tsx, with a "Try again" button
  const [{ members, mailboxes }, currentUserId] = await Promise.all([
    getTeam(),
    getCurrentUserId()
  ])

  const withoutMailbox = members.filter(
    (member) => !member.isAdmin && !member.mailboxId
  ).length

  return (
    <div className="@container space-y-6">
      <TeamHeader>
        <AddMemberDialog />
      </TeamHeader>

      {withoutMailbox > 0 ? (
        <p className="flex items-start gap-3 rounded-xl border border-brand/50 bg-brand/10 px-4 py-3 text-sm">
          <Mail
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0 text-brand-ink"
          />
          <span>
            {withoutMailbox === 1
              ? "1 team member has no mailbox, so they can't email leads yet."
              : `${withoutMailbox} team members have no mailbox, so they can't email leads yet.`}{" "}
            {mailboxes.length === 0 ? (
              <Link
                href="/admin/workspace-emails"
                className="font-medium underline underline-offset-4"
              >
                Connect a mailbox first
              </Link>
            ) : null}
          </span>
        </p>
      ) : null}

      <TeamList
        members={members}
        mailboxes={mailboxes}
        currentUserId={currentUserId}
      />
    </div>
  )
}

export default TeamPage
