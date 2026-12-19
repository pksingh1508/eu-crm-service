import Link from "next/link"
import { Mail } from "lucide-react"

import {
  DashboardPanel,
  panelRowClassName,
  panelRowHoverClassName
} from "@/components/dashboard/dashboard-panel"
import EmptyState from "@/components/ui/empty-state"
import InitialsAvatar from "@/components/ui/initials-avatar"
import { Skeleton } from "@/components/ui/skeleton"
import {
  buildEmailActivityHref,
  EMAIL_ACTIVITY_DEFAULTS
} from "@/lib/email-activity"
import { cn, formatNumber } from "@/lib/utils"
import {
  TEAM_ACTIVITY_LIMIT,
  type SenderActivity
} from "@/server/admin-dashboard/queries"

const panel = {
  title: "Team activity",
  description: "Emails sent in the last 7 days",
  href: "/admin/email-activity"
}

type SenderRowContentProps = {
  sender: SenderActivity
  // The bar's width, from 0 to 1
  share: number
  index: number
}

const SenderRowContent = ({ sender, share, index }: SenderRowContentProps) => (
  <>
    <InitialsAvatar name={sender.name} />
    <div className="min-w-0 flex-1">
      <div className="flex items-baseline justify-between gap-3">
        <p className="truncate text-sm font-medium">{sender.name}</p>
        <p
          className={cn(
            "shrink-0 text-sm font-semibold tabular-nums",
            sender.count === 0 && "font-normal text-muted-foreground"
          )}
        >
          {formatNumber(sender.count)}
          <span className="sr-only">
            {sender.count === 1 ? " email" : " emails"}
          </span>
        </p>
      </div>
      <p className="truncate text-xs text-muted-foreground">
        {sender.email ?? "No email"}
      </p>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
        <div
          className="h-full origin-left rounded-full bg-brand motion-safe:animate-grow-x"
          style={{
            width: `${share * 100}%`,
            animationDelay: `${300 + index * 60}ms`
          }}
        />
      </div>
    </div>
  </>
)

export const TeamActivity = ({
  senders,
  className
}: {
  // Sorted, with the most emails first
  senders: SenderActivity[]
  className?: string
}) => {
  const topCount = Math.max(1, senders[0]?.count ?? 0)
  const hiddenCount = senders.length - TEAM_ACTIVITY_LIMIT

  return (
    <DashboardPanel {...panel} className={className}>
      <div
        className="flex flex-1 flex-col motion-safe:animate-fade-in-up"
        style={{ animationDelay: "180ms" }}
      >
        {senders.length === 0 ? (
          <EmptyState
            className="flex-1"
            icon={Mail}
            title="No team members yet"
            description="Add people on the Team page to see their emails here."
          />
        ) : (
          <ul className="divide-y">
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
                        range: "7d"
                      })}
                      className={cn(panelRowClassName, panelRowHoverClassName)}
                    >
                      {content}
                    </Link>
                  ) : (
                    <div className={panelRowClassName}>{content}</div>
                  )}
                </li>
              )
            })}
          </ul>
        )}
        {hiddenCount > 0 ? (
          <p className="mt-auto border-t px-5 py-3 text-xs text-muted-foreground">
            And {formatNumber(hiddenCount)} more{" "}
            {hiddenCount === 1 ? "person" : "people"}
          </p>
        ) : null}
      </div>
    </DashboardPanel>
  )
}

export const TeamActivitySkeleton = ({ className }: { className?: string }) => (
  <DashboardPanel {...panel} className={className}>
    <ul className="divide-y">
      {Array.from({ length: 4 }, (_, index) => (
        <li key={index} className={panelRowClassName}>
          <Skeleton className="size-8 shrink-0 rounded-full" />
          <div className="min-w-0 flex-1">
            <div className="flex h-5 items-center justify-between gap-3">
              <Skeleton className="h-3.5 w-28" />
              <Skeleton className="h-3.5 w-6" />
            </div>
            <div className="flex h-4 items-center">
              <Skeleton className="h-3 w-40" />
            </div>
            <Skeleton className="mt-2 h-1.5 w-full rounded-full" />
          </div>
        </li>
      ))}
    </ul>
  </DashboardPanel>
)
