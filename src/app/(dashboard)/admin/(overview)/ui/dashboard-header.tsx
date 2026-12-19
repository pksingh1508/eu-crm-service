import PageHeader from "@/components/layout/page-header"

// Shared by the page and its loading state so the header doesn't move or flash
const DashboardHeader = () => (
  <PageHeader
    title="Dashboard"
    description="New leads coming in and the emails your team sends."
  />
)

export default DashboardHeader
