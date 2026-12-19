import { EmailActivityTableSkeleton } from "@/components/email-activity/email-activity-table"
import { ListToolbarSkeleton } from "@/components/list/list-toolbar"
import { Skeleton } from "@/components/ui/skeleton"

import EmailActivityHeader from "./ui/email-activity-header"
import { EmailSummarySkeleton } from "./ui/email-summary"

// Shown right away when opening Email activity, while the first page loads.
// Later searches and page changes keep the current rows on screen instead.
const EmailActivityLoading = () => (
  <div className="@container space-y-6">
    <EmailActivityHeader />
    <p role="status" className="sr-only">
      Loading email activity…
    </p>
    <EmailSummarySkeleton />

    <div className="overflow-hidden rounded-xl border bg-card shadow-xs">
      <ListToolbarSkeleton hasSelect />
      <EmailActivityTableSkeleton />
      <div className="flex items-center justify-between gap-4 border-t px-5 py-3">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-8 w-48" />
      </div>
    </div>
  </div>
)

export default EmailActivityLoading
