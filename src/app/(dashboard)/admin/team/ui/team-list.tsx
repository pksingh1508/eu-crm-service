import InitialsAvatar from "@/components/ui/initials-avatar"
import RelativeTime from "@/components/ui/relative-time"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"
import type { MailboxOption, TeamMember } from "@/server/team/queries"

import MailboxSelect from "./mailbox-select"
import RemoveMemberButton from "./remove-member-button"

const cardClassName =
  "overflow-hidden rounded-xl border bg-card text-card-foreground shadow-xs"
// On narrow screens the mailbox goes on a second line
const rowClassName =
  "grid grid-cols-[auto_minmax(0,1fr)_2.25rem] items-center gap-x-4 gap-y-3 px-5 py-4 @2xl:grid-cols-[auto_minmax(0,1fr)_18rem_2.25rem] @4xl:grid-cols-[auto_minmax(0,1fr)_9rem_20rem_2.25rem]"
const mailboxClassName =
  "col-span-3 row-start-2 min-w-0 @2xl:col-span-1 @2xl:col-start-3 @2xl:row-start-1 @4xl:col-start-4"
const lastEmailClassName =
  "hidden @4xl:col-start-3 @4xl:row-start-1 @4xl:block"

const Badge = ({
  children,
  className
}: {
  children: React.ReactNode
  className?: string
}) => (
  <span
    className={cn(
      "shrink-0 rounded-full border px-2 py-0.5 text-xs font-medium text-muted-foreground",
      className
    )}
  >
    {children}
  </span>
)

const LastEmail = ({
  date,
  className
}: {
  date: string | null
  className?: string
}) =>
  date ? (
    <RelativeTime date={date} className={className} />
  ) : (
    <span className={cn("text-muted-foreground", className)}>None yet</span>
  )

type TeamListProps = {
  members: TeamMember[]
  mailboxes: MailboxOption[]
  currentUserId: string | null
}

export const TeamList = ({
  members,
  mailboxes,
  currentUserId
}: TeamListProps) => (
  <section aria-label="Team members" className={cardClassName}>
    <ul className="divide-y">
      {members.map((member, index) => {
        const isCurrentUser = member.id === currentUserId

        return (
          <li
            key={member.id}
            className={cn(
              rowClassName,
              "transition-colors duration-150 hover:bg-muted/40 motion-safe:animate-fade-in"
            )}
            // The first rows fade in one after another
            style={{ animationDelay: `${Math.min(index, 12) * 40}ms` }}
          >
            <InitialsAvatar name={member.name} className="size-10 text-xs" />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <p className="truncate text-sm font-medium">{member.name}</p>
                {member.isAdmin ? (
                  <Badge className="border-transparent bg-brand text-brand-foreground">
                    Admin
                  </Badge>
                ) : null}
                {isCurrentUser ? <Badge>You</Badge> : null}
              </div>
              <p className="truncate text-xs text-muted-foreground">
                {member.email}
              </p>
              <p className="mt-0.5 truncate text-xs text-muted-foreground @4xl:hidden">
                Last email: <LastEmail date={member.lastEmailAt} />
              </p>
            </div>
            <div className={lastEmailClassName}>
              <p className="text-xs text-muted-foreground">Last email</p>
              <LastEmail date={member.lastEmailAt} className="text-sm" />
            </div>
            <div className={mailboxClassName}>
              <MailboxSelect member={member} mailboxes={mailboxes} />
            </div>
            {/* Nobody can remove their own account */}
            {isCurrentUser ? null : (
              <div className="col-start-3 row-start-1 @2xl:col-start-4 @4xl:col-start-5">
                <RemoveMemberButton member={member} />
              </div>
            )}
          </li>
        )
      })}
    </ul>
  </section>
)

export const TeamListSkeleton = () => (
  <div className={cardClassName}>
    <ul className="divide-y">
      {Array.from({ length: 5 }, (_, index) => (
        <li key={index} className={rowClassName}>
          <Skeleton className="size-10 rounded-full" />
          <div className="min-w-0">
            <div className="flex h-5.5 items-center">
              <Skeleton className="h-3.5 w-36 max-w-full" />
            </div>
            <div className="flex h-4 items-center">
              <Skeleton className="h-3 w-48 max-w-full" />
            </div>
          </div>
          <div className={lastEmailClassName}>
            <Skeleton className="h-3 w-16" />
            <Skeleton className="mt-2 h-3.5 w-24" />
          </div>
          <div className={mailboxClassName}>
            <Skeleton className="h-10 w-full rounded-lg" />
          </div>
        </li>
      ))}
    </ul>
  </div>
)
