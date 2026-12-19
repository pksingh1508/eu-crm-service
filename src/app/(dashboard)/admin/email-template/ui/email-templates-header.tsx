import PageHeader from "@/components/layout/page-header"

// Shared by the page, its loading state and its error state
const EmailTemplatesHeader = ({ children }: { children?: React.ReactNode }) => (
  <PageHeader
    title="Email Templates"
    description="Ready-made emails your team can send to leads."
  >
    {children}
  </PageHeader>
)

export default EmailTemplatesHeader
