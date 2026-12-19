import { EmailActivityTableSkeleton } from "@/components/email-activity/email-activity-table"
import { ListToolbarSkeleton } from "@/components/list/list-toolbar"
import { Skeleton } from "@/components/ui/skeleton"

import TeamEmailHeader from "./ui/team-email-header"

// Shown right away when opening Email center, while the first page loads.
// Later searches and page changes keep the current rows on screen instead.
const EmailCenterLoading = () => (
  <div className="@container space-y-6">
    <TeamEmailHeader />
    <p role="status" className="sr-only">
      Loading your emails…
    </p>

    <div className="overflow-hidden rounded-xl border bg-card shadow-xs">
      <ListToolbarSkeleton />
      <EmailActivityTableSkeleton scope="own" />
      <div className="flex items-center justify-between gap-4 border-t px-5 py-3">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-8 w-48" />
      </div>
    </div>
  </div>
)

export default EmailCenterLoading
