import { Mail, MailPlus } from "lucide-react"

import EmptyState from "@/components/ui/empty-state"
import RelativeTime from "@/components/ui/relative-time"
import { Skeleton } from "@/components/ui/skeleton"
import { cn, formatNumber } from "@/lib/utils"
import type { Mailbox } from "@/server/workspace-emails/queries"

import MailboxActions from "./mailbox-actions"

const cardClassName =
  "overflow-hidden rounded-xl border bg-card text-card-foreground shadow-xs"
const rowClassName = "flex items-center gap-4 px-5 py-4"

const StatusBadge = ({ isActive }: { isActive: boolean }) => (
  <span
    className={cn(
      "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium",
      isActive
        ? "border-success/30 bg-success/5 text-success"
        : "border-destructive/30 bg-destructive/5 text-destructive"
    )}
  >
    <span
      aria-hidden="true"
      className={cn(
        "size-1.5 rounded-full",
        isActive ? "bg-success" : "bg-destructive"
      )}
    />
    {isActive ? "Connected" : "Inactive"}
  </span>
)

const usedByLabel = (names: string[]) => {
  if (names.length === 0) return "Nobody yet"
  if (names.length <= 2) return names.join(" and ")
  return `${names[0]} and ${names.length - 1} others`
}

const MailboxRow = ({
  mailbox,
  index
}: {
  mailbox: Mailbox
  index: number
}) => {
  const usedBy = usedByLabel(mailbox.usedBy)
  const sentLabel =
    mailbox.sentTotal === null ? "—" : formatNumber(mailbox.sentTotal)

  return (
    <li
      className={cn(
        rowClassName,
        "transition-colors duration-150 hover:bg-muted/40 motion-safe:animate-fade-in"
      )}
      // The first rows fade in one after another
      style={{ animationDelay: `${Math.min(index, 12) * 40}ms` }}
    >
      <span
        aria-hidden="true"
        className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-brand/20 text-brand-ink dark:bg-brand/10"
      >
        <Mail className="size-4" />
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <p className="truncate text-sm font-medium">
            {mailbox.displayName || mailbox.email}
          </p>
          <StatusBadge isActive={mailbox.isActive} />
        </div>
        {mailbox.displayName ? (
          <p className="truncate text-xs text-muted-foreground">
            {mailbox.email}
          </p>
        ) : null}
        {mailbox.signedInAs ? (
          <p className="truncate text-xs text-muted-foreground">
            Signed in to Google as {mailbox.signedInAs}
          </p>
        ) : null}
        <p className="mt-1 truncate text-xs text-muted-foreground @3xl:hidden">
          {sentLabel} sent · Used by: {usedBy}
        </p>
      </div>

      <div className="hidden w-36 shrink-0 @3xl:block">
        <p className="text-xs text-muted-foreground">Emails sent</p>
        <p className="truncate text-sm">
          <span className="font-medium">{sentLabel}</span>
          {mailbox.sentThisWeek ? (
            <span className="text-muted-foreground">
              {" "}
              · {formatNumber(mailbox.sentThisWeek)} this week
            </span>
          ) : null}
        </p>
      </div>

      <div
        className="hidden w-44 shrink-0 @3xl:block"
        title={mailbox.usedBy.join(", ") || undefined}
      >
        <p className="text-xs text-muted-foreground">Used by</p>
        <p
          className={cn(
            "truncate text-sm",
            mailbox.usedBy.length === 0 && "text-muted-foreground"
          )}
        >
          {usedBy}
        </p>
      </div>

      <div className="hidden w-24 shrink-0 @3xl:block">
        <p className="text-xs text-muted-foreground">Added</p>
        <RelativeTime date={mailbox.createdAt} className="block text-sm" />
      </div>

      <MailboxActions
        id={mailbox.id}
        email={mailbox.email}
        displayName={mailbox.displayName}
      />
    </li>
  )
}

export const MailboxList = ({ mailboxes }: { mailboxes: Mailbox[] }) => (
  <section aria-label="Connected mailboxes" className={cardClassName}>
    {mailboxes.length === 0 ? (
      <EmptyState
        icon={MailPlus}
        title="No mailboxes yet"
        description="Connect a Google Workspace mailbox so your team can email leads."
        className="py-20"
      />
    ) : (
      <ul className="divide-y">
        {mailboxes.map((mailbox, index) => (
          <MailboxRow key={mailbox.id} mailbox={mailbox} index={index} />
        ))}
      </ul>
    )}
  </section>
)

export const MailboxListSkeleton = () => (
  <div className={cardClassName}>
    <ul className="divide-y">
      {Array.from({ length: 4 }, (_, index) => (
        <li key={index} className={rowClassName}>
          <Skeleton className="size-10 shrink-0 rounded-lg" />
          <div className="min-w-0 flex-1">
            <div className="flex h-5.5 items-center">
              <Skeleton className="h-3.5 w-40 max-w-full" />
            </div>
            <div className="flex h-4 items-center">
              <Skeleton className="h-3 w-52 max-w-full" />
            </div>
            <div className="mt-1 flex h-4 items-center @3xl:hidden">
              <Skeleton className="h-3 w-32" />
            </div>
          </div>
          <div className="hidden w-36 shrink-0 space-y-2 @3xl:block">
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-3.5 w-24" />
          </div>
          <div className="hidden w-44 shrink-0 space-y-2 @3xl:block">
            <Skeleton className="h-3 w-14" />
            <Skeleton className="h-3.5 w-32" />
          </div>
          <div className="hidden w-24 shrink-0 space-y-2 @3xl:block">
            <Skeleton className="h-3 w-12" />
            <Skeleton className="h-3.5 w-20" />
          </div>
          <Skeleton className="h-9 w-16 shrink-0" />
        </li>
      ))}
    </ul>
  </div>
)
