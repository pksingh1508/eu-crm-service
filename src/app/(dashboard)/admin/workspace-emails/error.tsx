"use client"

import LoadError from "@/components/ui/load-error"

import WorkspaceEmailsHeader from "./ui/workspace-emails-header"

const WorkspaceEmailsError = (props: {
  error: Error & { digest?: string }
  reset: () => void
}) => (
  <div className="space-y-6">
    <WorkspaceEmailsHeader />
    <LoadError title="Couldn't load the mailboxes" {...props} />
  </div>
)

export default WorkspaceEmailsError
