import PageHeader from "@/components/layout/page-header"

// Shared by the page and its loading state so the header doesn't move or flash
const TeamHeader = ({ children }: { children?: React.ReactNode }) => (
  <PageHeader
    title="Team"
    description="Who can sign in, and which mailbox they send from."
  >
    {children}
  </PageHeader>
)

export default TeamHeader
