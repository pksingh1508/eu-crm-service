import { ActivityChartSkeleton } from "@/components/dashboard/activity-chart"
import { BusiestHoursSkeleton } from "@/components/dashboard/busiest-hours"
import { DashboardHeaderSkeleton } from "@/components/dashboard/dashboard-header"
import { LeadsPanelSkeleton } from "@/components/dashboard/leads-panel"
import { MetricCardsSkeleton } from "@/components/dashboard/metric-card"
import { NeedsAttentionSkeleton } from "@/components/dashboard/needs-attention"
import { RECENT_LEADS_LIMIT } from "@/server/admin-dashboard/queries"

import { recentLeadsPanel } from "./ui/recent-leads-panel"
import { TeamActivitySkeleton } from "./ui/team-activity"

// Shown right away while the dashboard data loads. It lives in the (overview)
// route group so it only applies to /admin, not the other admin pages. The
// layout mirrors page.tsx.
const AdminDashboardLoading = () => (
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
        <TeamActivitySkeleton className="@4xl:col-span-2" />
        <LeadsPanelSkeleton
          title={recentLeadsPanel.title}
          description={recentLeadsPanel.description}
          href={recentLeadsPanel.href}
          rows={RECENT_LEADS_LIMIT}
          className="@4xl:col-span-3"
        />
        <BusiestHoursSkeleton className="@4xl:col-span-2" />
      </div>
    </div>
  </div>
)

export default AdminDashboardLoading
