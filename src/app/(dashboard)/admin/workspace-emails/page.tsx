import { firstValue, type RawSearchParams } from "@/lib/list-params"
import { getMailboxes } from "@/server/workspace-emails/queries"

import ConnectMailboxDialog from "./ui/connect-mailbox-dialog"
import ConnectionNotice from "./ui/connection-notice"
import { MailboxList } from "./ui/mailbox-list"
import WorkspaceEmailsHeader from "./ui/workspace-emails-header"

// Set by the Google callback (api/google/oauth/callback)
const statusMessages: Record<string, string> = {
  linked: "Mailbox connected. You can now assign it on the Team page.",
  refreshed: "Mailbox reconnected."
}

const WorkspaceEmailsPage = async ({
  searchParams
}: {
  searchParams: Promise<RawSearchParams>
}) => {
  const params = await searchParams
  const errorMessage = firstValue(params.error)
  const message = errorMessage || statusMessages[firstValue(params.status) ?? ""]
  // Errors are shown by error.tsx, with a "Try again" button
  const mailboxes = await getMailboxes()

  return (
    <div className="@container space-y-6">
      <WorkspaceEmailsHeader>
        <ConnectMailboxDialog />
      </WorkspaceEmailsHeader>
      {message ? (
        <ConnectionNotice message={message} isError={Boolean(errorMessage)} />
      ) : null}
      <MailboxList mailboxes={mailboxes} />
    </div>
  )
}

export default WorkspaceEmailsPage
