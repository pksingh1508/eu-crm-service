import LeadCard from "@/components/leads/lead-card"
import { Skeleton } from "@/components/ui/skeleton"

import BackToLeads from "./ui/back-to-leads"

const RowSkeleton = () => (
  <div className="flex items-center gap-3">
    <Skeleton className="size-9 shrink-0 rounded-lg" />
    <div className="flex-1 space-y-2">
      <Skeleton className="h-3 w-12" />
      <Skeleton className="h-3.5 w-44 max-w-full" />
    </div>
  </div>
)

// Shown right away while the lead loads. The layout mirrors page.tsx.
const LeadDetailLoading = () => (
  <div className="@container space-y-4 md:space-y-6">
    <BackToLeads />
    <p role="status" className="sr-only">
      Loading lead…
    </p>
    <div className="flex items-center gap-4 rounded-xl border bg-card p-5 shadow-xs md:p-6">
      <Skeleton className="size-14 shrink-0 rounded-full" />
      <div className="min-w-0 flex-1 space-y-2.5">
        <Skeleton className="h-7 w-56 max-w-full" />
        <Skeleton className="h-5 w-40 max-w-full" />
      </div>
    </div>
    <div className="grid items-start gap-4 md:gap-6 @4xl:grid-cols-5">
      <div className="@4xl:order-2 @4xl:col-span-2">
        <LeadCard title="Contact">
          <div className="space-y-4">
            <RowSkeleton />
            <RowSkeleton />
          </div>
        </LeadCard>
      </div>
      <div className="@4xl:col-span-3">
        <LeadCard title="Timeline">
          <div className="flex items-center gap-4">
            <Skeleton className="size-8 shrink-0 rounded-full" />
            <Skeleton className="h-3.5 w-40" />
          </div>
        </LeadCard>
      </div>
    </div>
  </div>
)

export default LeadDetailLoading
