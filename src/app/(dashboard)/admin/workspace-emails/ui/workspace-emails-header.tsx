import PageHeader from "@/components/layout/page-header"

// Shared by the page and its loading state so the header doesn't move or flash
const WorkspaceEmailsHeader = ({ children }: { children?: React.ReactNode }) => (
  <PageHeader
    title="Workspace Emails"
    description="The Gmail mailboxes your team sends from."
  >
    {children}
  </PageHeader>
)

export default WorkspaceEmailsHeader
