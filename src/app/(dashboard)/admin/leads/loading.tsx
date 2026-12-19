import { LeadsTableSkeleton } from "@/components/leads/leads-table"
import { ListToolbarSkeleton } from "@/components/list/list-toolbar"
import { Skeleton } from "@/components/ui/skeleton"

import LeadsHeader from "./ui/leads-header"

// Shown right away when opening Leads, while the first page of leads loads.
// Later searches and page changes keep the current rows on screen instead.
const LeadsLoading = () => (
  <div className="@container space-y-6">
    <LeadsHeader>
      <Skeleton className="h-10 w-full rounded-lg sm:w-36" />
    </LeadsHeader>
    <p role="status" className="sr-only">
      Loading leads…
    </p>

    <div className="overflow-hidden rounded-xl border bg-card shadow-xs">
      <ListToolbarSkeleton>
        <div className="grid w-full grid-cols-2 gap-3 @xl:grid-cols-3 @3xl:flex">
          <Skeleton className="h-10 rounded-lg @3xl:w-48" />
          <Skeleton className="h-10 rounded-lg @3xl:w-52" />
          <Skeleton className="h-10 rounded-lg @max-xl:col-span-2 @3xl:ml-auto @3xl:w-48" />
        </div>
      </ListToolbarSkeleton>
      <LeadsTableSkeleton />
      <div className="flex items-center justify-between gap-4 border-t px-5 py-3">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-8 w-48" />
      </div>
    </div>
  </div>
)

export default LeadsLoading
