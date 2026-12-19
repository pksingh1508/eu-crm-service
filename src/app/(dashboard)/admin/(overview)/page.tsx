import {
  Clock,
  Inbox,
  MailCheck,
  MailWarning,
  Send,
  UserRoundX
} from "lucide-react"

import { ActivityChart } from "@/components/dashboard/activity-chart"
import { BusiestHours } from "@/components/dashboard/busiest-hours"
import {
  compareCounts,
  compareRates,
  compareWaits,
  toPercent
} from "@/components/dashboard/changes"
import DashboardContent from "@/components/dashboard/dashboard-content"
import DashboardHeader from "@/components/dashboard/dashboard-header"
import { LeadsPanel } from "@/components/dashboard/leads-panel"
import { ChangeLabel, MetricCards } from "@/components/dashboard/metric-card"
import {
  getLateLeadsItem,
  NeedsAttention,
  type AttentionItem
} from "@/components/dashboard/needs-attention"
import { UrlStateProvider } from "@/components/list/url-state"
import {
  ADMIN_DASHBOARD_PATH,
  DASHBOARD_DEFAULTS,
  parseDashboardSearchParams
} from "@/lib/dashboard"
import { formatDuration } from "@/lib/durations"
import { buildLeadsHref } from "@/lib/leads"
import type { RawSearchParams } from "@/lib/list-params"
import { getSupabaseServerClient } from "@/lib/supabase/server"
import { formatNumber } from "@/lib/utils"
import {
  getAdminDashboard,
  type AdminDashboard
} from "@/server/admin-dashboard/queries"

import { recentLeadsPanel } from "./ui/recent-leads-panel"
import { TeamActivity } from "./ui/team-activity"

const getAttentionItems = ({
  lateLeads,
  membersWithoutMailbox,
  inactiveMailboxes
}: AdminDashboard["attention"]): AttentionItem[] => [
  getLateLeadsItem(
    lateLeads,
    buildLeadsHref({ status: "new", sort: "waiting" })
  ),
  {
    icon: UserRoundX,
    count: membersWithoutMailbox,
    text: `team ${
      membersWithoutMailbox === 1 ? "member can't" : "members can't"
    } send emails yet`,
    href: "/admin/team"
  },
  {
    icon: MailWarning,
    count: inactiveMailboxes,
    text: `${
      inactiveMailboxes === 1 ? "mailbox is" : "mailboxes are"
    } disconnected`,
    href: "/admin/workspace-emails"
  }
]

const getMetrics = (dashboard: AdminDashboard) => {
  const { response, previousResponse, days } = dashboard

  return [
    {
      icon: Inbox,
      label: "Waiting leads",
      value: formatNumber(dashboard.waiting),
      hint: "Not emailed yet, right now"
    },
    {
      icon: Send,
      label: "Emails sent",
      value: formatNumber(dashboard.emails),
      change: compareCounts(dashboard.emails, dashboard.previousEmails),
      hint: `${formatNumber(dashboard.previousEmails)} in the ${days} days before`
    },
    {
      icon: MailCheck,
      label: "Emailed rate",
      value:
        response.emailedRate === null
          ? "—"
          : `${toPercent(response.emailedRate)}%`,
      change: compareRates(response.emailedRate, previousResponse.emailedRate),
      hint: "Of the new leads got an email"
    },
    {
      icon: Clock,
      label: "Time to first email",
      value:
        response.responseMs === null ? "—" : formatDuration(response.responseMs),
      change: compareWaits(response.responseMs, previousResponse.responseMs),
      hint: "Typical wait of emailed leads"
    }
  ]
}

const AdminDashboardPage = async ({
  searchParams
}: {
  searchParams: Promise<RawSearchParams>
}) => {
  const params = parseDashboardSearchParams(await searchParams)
  const supabase = await getSupabaseServerClient()
  const { data } = await supabase.auth.getUser()
  const dashboard = await getAdminDashboard(params.range, data.user?.id ?? null)
  const leadsChange = compareCounts(dashboard.leads, dashboard.previousLeads)

  return (
    <UrlStateProvider
      pathname={ADMIN_DASHBOARD_PATH}
      params={params}
      defaults={DASHBOARD_DEFAULTS}
    >
      {/* Column counts follow the width of the content area (a container
          query), so they account for the sidebar */}
      <div className="@container space-y-6 md:space-y-8">
        <DashboardHeader firstName={dashboard.firstName} />

        <DashboardContent>
          <NeedsAttention
            items={getAttentionItems(dashboard.attention)}
            isIncomplete={dashboard.isIncomplete}
          />

          <MetricCards metrics={getMetrics(dashboard)} />

          <div className="grid gap-4 md:gap-6 @4xl:grid-cols-5">
            <ActivityChart
              title="New leads"
              mainLabel="Leads"
              otherLabel="Emails sent"
              // A new key per period, so the bars grow again
              key={params.range}
              buckets={dashboard.buckets}
              total={dashboard.leads}
              days={dashboard.days}
              className="@4xl:col-span-3"
            >
              {leadsChange ? (
                <p className="text-xs text-white/75">
                  <ChangeLabel change={leadsChange} className="mr-1 text-sm" />
                  vs the {dashboard.days} days before
                </p>
              ) : null}
            </ActivityChart>
            <TeamActivity
              senders={dashboard.senders}
              quietMembers={dashboard.quietMembers}
              teamSize={dashboard.teamSize}
              range={params.range}
              days={dashboard.days}
              className="@4xl:col-span-2"
            />
            <LeadsPanel
              {...recentLeadsPanel}
              leads={dashboard.recentLeads}
              className="@4xl:col-span-3"
            />
            <BusiestHours
              hours={dashboard.hours}
              days={dashboard.days}
              className="@4xl:col-span-2"
            />
          </div>
        </DashboardContent>
      </div>
    </UrlStateProvider>
  )
}

export default AdminDashboardPage
