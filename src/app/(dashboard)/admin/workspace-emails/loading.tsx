import { Skeleton } from "@/components/ui/skeleton"

import { MailboxListSkeleton } from "./ui/mailbox-list"
import WorkspaceEmailsHeader from "./ui/workspace-emails-header"

// Shown right away when opening Workspace Emails, while the mailboxes load
const WorkspaceEmailsLoading = () => (
  <div className="@container space-y-6">
    <WorkspaceEmailsHeader>
      <Skeleton className="h-10 w-full rounded-lg sm:w-44" />
    </WorkspaceEmailsHeader>
    <p role="status" className="sr-only">
      Loading mailboxes…
    </p>
    <MailboxListSkeleton />
  </div>
)

export default WorkspaceEmailsLoading
