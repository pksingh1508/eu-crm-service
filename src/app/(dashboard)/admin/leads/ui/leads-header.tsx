import PageHeader from "@/components/layout/page-header"

// Shared by the page, its loading state and its error state
const LeadsHeader = ({ children }: { children?: React.ReactNode }) => (
  <PageHeader
    title="Leads"
    description="Every lead that came in, with the new ones first."
  >
    {children}
  </PageHeader>
)

export default LeadsHeader
