import { redirect } from "next/navigation"
import { Clock, Inbox, Mail, MailWarning, Send } from "lucide-react"

import { ActivityChart } from "@/components/dashboard/activity-chart"
import { BusiestHours } from "@/components/dashboard/busiest-hours"
import { compareCounts, compareWaits } from "@/components/dashboard/changes"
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
  DASHBOARD_DEFAULTS,
  parseDashboardSearchParams,
  TEAM_DASHBOARD_PATH
} from "@/lib/dashboard"
import { formatTimeAgo } from "@/lib/dates"
import { formatDuration } from "@/lib/durations"
import { buildTeamLeadsHref } from "@/lib/leads"
import type { RawSearchParams } from "@/lib/list-params"
import { getSupabaseServerClient } from "@/lib/supabase/server"
import { formatNumber } from "@/lib/utils"
import {
  getTeamDashboard,
  type TeamDashboard
} from "@/server/team-dashboard/queries"
import { mailboxProblemMessages } from "@/server/workspace-emails/queries"

import { leadsQueuePanel } from "./ui/leads-queue-panel"
import { RecentEmails } from "./ui/recent-emails"

const getAttentionItems = ({
  mailboxProblem,
  lateLeads
}: TeamDashboard): AttentionItem[] => [
  // First, as nothing else can be done without a mailbox
  ...(mailboxProblem
    ? [{ icon: MailWarning, text: mailboxProblemMessages[mailboxProblem] }]
    : []),
  getLateLeadsItem(
    lateLeads,
    buildTeamLeadsHref({ status: "new", sort: "waiting" })
  )
]

const getMetrics = (dashboard: TeamDashboard) => {
  const { days, responseMs } = dashboard
  const lastSentAt = dashboard.recentEmails[0]?.created_at

  return [
    {
      icon: Inbox,
      label: "Waiting leads",
      value: formatNumber(dashboard.waiting),
      hint: "Not emailed yet, right now"
    },
    {
      icon: Send,
      label: "Emails you sent",
      value: formatNumber(dashboard.emails),
      change: compareCounts(dashboard.emails, dashboard.previousEmails),
      hint: `${formatNumber(dashboard.previousEmails)} in the ${days} days before`
    },
    {
      icon: Clock,
      label: "Time to first email",
      value: responseMs === null ? "—" : formatDuration(responseMs),
      change: compareWaits(responseMs, dashboard.previousResponseMs),
      hint: "Typical wait of leads you emailed"
    },
    {
      icon: Mail,
      label: "All-time emails",
      value: formatNumber(dashboard.allTimeEmails),
      hint: lastSentAt
        ? `Last one ${formatTimeAgo(lastSentAt)}`
        : "No emails sent yet"
    }
  ]
}

const TeamDashboardPage = async ({
  searchParams
}: {
  searchParams: Promise<RawSearchParams>
}) => {
  const params = parseDashboardSearchParams(await searchParams)
  const supabase = await getSupabaseServerClient()
  const {
    data: { user },
    error: userError
  } = await supabase.auth.getUser()

  if (userError) {
    console.error("[team-dashboard] failed to verify auth user", userError)
  }

  if (!user) {
    redirect("/login")
  }

  const dashboard = await getTeamDashboard(params.range, user.id)
  const emailsChange = compareCounts(dashboard.emails, dashboard.previousEmails)

  return (
    <UrlStateProvider
      pathname={TEAM_DASHBOARD_PATH}
      params={params}
      defaults={DASHBOARD_DEFAULTS}
    >
      {/* Column counts follow the width of the content area (a container
          query), so they account for the sidebar */}
      <div className="@container space-y-6 md:space-y-8">
        <DashboardHeader firstName={dashboard.firstName} />

        <DashboardContent>
          <NeedsAttention
            items={getAttentionItems(dashboard)}
            isIncomplete={dashboard.isIncomplete}
          />

          <MetricCards metrics={getMetrics(dashboard)} />

          <div className="grid gap-4 md:gap-6 @4xl:grid-cols-5">
            <ActivityChart
              // A new key per period, so the bars grow again
              key={params.range}
              title="Emails you sent"
              mainLabel="Your emails"
              otherLabel="New leads"
              buckets={dashboard.buckets}
              total={dashboard.emails}
              days={dashboard.days}
              className="@4xl:col-span-3"
            >
              {emailsChange ? (
                <p className="text-xs text-white/75">
                  <ChangeLabel change={emailsChange} className="mr-1 text-sm" />
                  vs the {dashboard.days} days before
                </p>
              ) : null}
            </ActivityChart>
            <LeadsPanel
              {...leadsQueuePanel}
              leads={dashboard.queue}
              className="@4xl:col-span-2"
            />
            <RecentEmails
              emails={dashboard.recentEmails}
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

export default TeamDashboardPage
