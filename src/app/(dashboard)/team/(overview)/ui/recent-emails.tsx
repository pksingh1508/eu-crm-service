import { MailX } from "lucide-react"

import {
  DashboardPanel,
  panelRowClassName,
  panelRowHoverClassName
} from "@/components/dashboard/dashboard-panel"
import { LeadPanelProvider, LeadPanelRow } from "@/components/leads/lead-panel"
import EmptyState from "@/components/ui/empty-state"
import InitialsAvatar from "@/components/ui/initials-avatar"
import RelativeTime from "@/components/ui/relative-time"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"
import type { LeadListItem, RecentEmail } from "@/server/leads/queries"
import { RECENT_EMAILS_LIMIT } from "@/server/team-dashboard/queries"

const panel = {
  title: "Recent emails",
  description: "The latest emails you've sent",
  href: "/team/email"
}

const rowClassName = cn(panelRowClassName, "flex-1")

const EmailRowContent = ({ email }: { email: RecentEmail }) => (
  <>
    <InitialsAvatar name={email.lead?.name ?? "?"} className="size-9" />
    <div className="min-w-0 flex-1">
      {email.lead ? (
        <button
          type="button"
          aria-haspopup="dialog"
          data-lead-id={email.lead.id}
          className="block max-w-full truncate rounded-sm text-left text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {email.lead.name}
        </button>
      ) : (
        <p className="truncate text-sm font-medium">Unknown lead</p>
      )}
      <p className="truncate text-xs text-muted-foreground">
        {email.subject?.trim() || "(No subject)"}
      </p>
    </div>
    <RelativeTime
      date={email.created_at}
      className="shrink-0 text-xs text-muted-foreground"
    />
  </>
)

// Each lead once, also when it got more than one of the emails
const getLeads = (emails: RecentEmail[]): LeadListItem[] =>
  Array.from(
    new Map(
      emails.flatMap(({ lead }) => (lead ? [[lead.id, lead] as const] : []))
    ).values()
  )

export const RecentEmails = ({
  emails,
  className
}: {
  emails: RecentEmail[]
  className?: string
}) => (
  <DashboardPanel {...panel} className={className}>
    {emails.length === 0 ? (
      <EmptyState
        className="flex-1"
        icon={MailX}
        title="No emails yet"
        description="Emails you send to leads will show up here."
      />
    ) : (
      // A click opens the lead on this page
      <LeadPanelProvider leads={getLeads(emails)}>
        <ul className="flex flex-1 flex-col divide-y">
          {emails.map((email) =>
            email.lead ? (
              <LeadPanelRow
                as="li"
                key={email.id}
                leadId={email.lead.id}
                className={cn(rowClassName, panelRowHoverClassName)}
              >
                <EmailRowContent email={email} />
              </LeadPanelRow>
            ) : (
              <li key={email.id} className={rowClassName}>
                <EmailRowContent email={email} />
              </li>
            )
          )}
        </ul>
      </LeadPanelProvider>
    )}
  </DashboardPanel>
)

export const RecentEmailsSkeleton = ({ className }: { className?: string }) => (
  <DashboardPanel {...panel} className={className}>
    <ul className="flex flex-1 flex-col divide-y">
      {Array.from({ length: RECENT_EMAILS_LIMIT }, (_, index) => (
        <li key={index} className={rowClassName}>
          <Skeleton className="size-9 shrink-0 rounded-full" />
          <div className="min-w-0 flex-1">
            <div className="flex h-5 items-center">
              <Skeleton className="h-3.5 w-32" />
            </div>
            <div className="flex h-4 items-center">
              <Skeleton className="h-3 w-56 max-w-full" />
            </div>
          </div>
          <Skeleton className="h-3 w-16 shrink-0" />
        </li>
      ))}
    </ul>
  </DashboardPanel>
)
