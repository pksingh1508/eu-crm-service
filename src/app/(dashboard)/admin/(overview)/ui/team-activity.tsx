import Link from "next/link"
import { Mail } from "lucide-react"

import {
  DashboardPanel,
  panelRowHoverClassName
} from "@/components/dashboard/dashboard-panel"
import EmptyState from "@/components/ui/empty-state"
import InitialsAvatar from "@/components/ui/initials-avatar"
import { Skeleton } from "@/components/ui/skeleton"
import type { DashboardRange } from "@/lib/dashboard"
import {
  buildEmailActivityHref,
  EMAIL_ACTIVITY_DEFAULTS
} from "@/lib/email-activity"
import { cn, formatNumber } from "@/lib/utils"
import {
  TEAM_ACTIVITY_LIMIT,
  type SenderActivity
} from "@/server/admin-dashboard/queries"

const rowClassName = "flex items-center gap-3 px-5 py-3"

const SenderRowContent = ({
  sender,
  share,
  index
}: {
  sender: SenderActivity
  // The bar's width, from 0 to 1
  share: number
  index: number
}) => (
  <>
    <InitialsAvatar name={sender.name} />
    <div className="min-w-0 flex-1">
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <p className="truncate font-medium">{sender.name}</p>
        <p className="shrink-0 font-semibold">
          {formatNumber(sender.count)}
          <span className="sr-only">
            {sender.count === 1 ? " email" : " emails"}
          </span>
        </p>
      </div>
      <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-muted">
        <div
          className="h-full origin-left rounded-full bg-brand motion-safe:animate-grow-x"
          style={{
            width: `${share * 100}%`,
            animationDelay: `${200 + index * 60}ms`
          }}
        />
      </div>
    </div>
  </>
)

type TeamActivityProps = {
  // Everyone who sent something, with the most emails first
  senders: SenderActivity[]
  quietMembers: number
  teamSize: number
  range: DashboardRange
  days: number
  className?: string
}

const getFooter = (hidden: number, quiet: number) =>
  [
    hidden > 0 ? `${formatNumber(hidden)} more sent emails` : null,
    quiet > 0
      ? `${formatNumber(quiet)} team ${
          quiet === 1 ? "member" : "members"
        } sent none`
      : null
  ]
    .filter(Boolean)
    .join(" · ")

export const TeamActivity = ({
  senders,
  quietMembers,
  teamSize,
  range,
  days,
  className
}: TeamActivityProps) => {
  const topCount = Math.max(1, senders[0]?.count ?? 0)
  const footer = getFooter(senders.length - TEAM_ACTIVITY_LIMIT, quietMembers)

  return (
    <DashboardPanel
      title="Team activity"
      description={`Emails sent, last ${days} days`}
      href={buildEmailActivityHref({ ...EMAIL_ACTIVITY_DEFAULTS, range })}
      className={className}
    >
      {senders.length === 0 ? (
        <EmptyState
          className="flex-1"
          icon={Mail}
          title={teamSize > 0 ? "No emails sent yet" : "No team members yet"}
          description={
            teamSize > 0
              ? "Nobody emailed a lead in this period."
              : "Add people on the Team page to see their emails here."
          }
        />
      ) : (
        <>
          <ul className="flex flex-1 flex-col divide-y">
            {senders.slice(0, TEAM_ACTIVITY_LIMIT).map((sender, index) => {
              const content = (
                <SenderRowContent
                  sender={sender}
                  share={sender.count / topCount}
                  index={index}
                />
              )

              return (
                <li key={sender.id ?? "unknown"}>
                  {sender.id ? (
                    <Link
                      // The same emails that are counted here
                      href={buildEmailActivityHref({
                        ...EMAIL_ACTIVITY_DEFAULTS,
                        member: sender.id,
                        range
                      })}
                      className={cn(
                        rowClassName,
                        panelRowHoverClassName,
                        "outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                      )}
                    >
                      {content}
                    </Link>
                  ) : (
                    <div className={rowClassName}>{content}</div>
                  )}
                </li>
              )
            })}
          </ul>
          {footer ? (
            <p className="border-t px-5 py-3 text-xs text-muted-foreground">
              {footer}
            </p>
          ) : null}
        </>
      )}
    </DashboardPanel>
  )
}

export const TeamActivitySkeleton = ({ className }: { className?: string }) => (
  <DashboardPanel
    title="Team activity"
    description="Emails sent"
    href="/admin/email-activity"
    className={className}
  >
    <ul className="divide-y">
      {Array.from({ length: TEAM_ACTIVITY_LIMIT }, (_, index) => (
        <li key={index} className={rowClassName}>
          <Skeleton className="size-8 shrink-0 rounded-full" />
          <div className="min-w-0 flex-1">
            <div className="flex h-5 items-center justify-between gap-3">
              <Skeleton className="h-3.5 w-28" />
              <Skeleton className="h-3.5 w-6" />
            </div>
            <Skeleton className="mt-1.5 h-1 w-full rounded-full" />
          </div>
        </li>
      ))}
    </ul>
  </DashboardPanel>
)
