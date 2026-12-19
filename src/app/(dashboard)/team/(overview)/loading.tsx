import { ActivityChartSkeleton } from "@/components/dashboard/activity-chart"
import { BusiestHoursSkeleton } from "@/components/dashboard/busiest-hours"
import { DashboardHeaderSkeleton } from "@/components/dashboard/dashboard-header"
import { LeadsPanelSkeleton } from "@/components/dashboard/leads-panel"
import { MetricCardsSkeleton } from "@/components/dashboard/metric-card"
import { NeedsAttentionSkeleton } from "@/components/dashboard/needs-attention"
import { QUEUE_LIMIT } from "@/server/team-dashboard/queries"

import { leadsQueuePanel } from "./ui/leads-queue-panel"
import { RecentEmailsSkeleton } from "./ui/recent-emails"

// Shown right away while the dashboard data loads. It lives in the (overview)
// route group so it only applies to /team, not the other team pages. The
// layout mirrors page.tsx.
const TeamDashboardLoading = () => (
  <div className="@container space-y-6 md:space-y-8">
    <DashboardHeaderSkeleton />
    <p role="status" className="sr-only">
      Loading dashboard…
    </p>

    <div className="space-y-4 md:space-y-6">
      <NeedsAttentionSkeleton />
      <MetricCardsSkeleton />

      <div className="grid gap-4 md:gap-6 @4xl:grid-cols-5">
        <ActivityChartSkeleton className="@4xl:col-span-3" />
        <LeadsPanelSkeleton
          title={leadsQueuePanel.title}
          description={leadsQueuePanel.description}
          href={leadsQueuePanel.href}
          rows={QUEUE_LIMIT}
          className="@4xl:col-span-2"
        />
        <RecentEmailsSkeleton className="@4xl:col-span-3" />
        <BusiestHoursSkeleton className="@4xl:col-span-2" />
      </div>
    </div>
  </div>
)

export default TeamDashboardLoading
