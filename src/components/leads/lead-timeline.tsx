import { ChevronRight, CircleDot, RotateCcw, Send, UserPlus } from "lucide-react"

import RelativeTime from "@/components/ui/relative-time"
import {
  getLeadStatusLabel,
  hasAppliedAgain,
  type LeadDates
} from "@/lib/leads"
import { cn } from "@/lib/utils"

import LeadCard from "./lead-card"

export type LeadEvent = {
  id: string
  event_type: string
  created_at: string
  subject: string | null
  body: string | null
  message: string | null
  status: string | null
  // "you", a name, or null when it's not known
  actor: string | null
}

const EVENT_LABELS: Record<string, string> = {
  created: "Lead created",
  updated: "Lead updated",
  assigned: "Lead assigned",
  status_changed: "Status changed",
  note_added: "Note added",
  contacted: "Contacted",
  email_sent: "Email sent",
  email_received: "Email received"
}

type TimelineItemProps = {
  icon: React.ReactNode
  title: string
  date: string
  isHighlighted?: boolean
  children?: React.ReactNode
}

const TimelineItem = ({
  icon,
  title,
  date,
  isHighlighted = false,
  children
}: TimelineItemProps) => (
  <li className="group/item relative flex gap-4 pb-6 last:pb-0">
    {/* The line to the next item */}
    <span
      aria-hidden="true"
      className="absolute top-9 bottom-1 left-4 w-px -translate-x-1/2 bg-border group-last/item:hidden"
    />
    <span
      aria-hidden="true"
      className={cn(
        "flex size-8 shrink-0 items-center justify-center rounded-full [&_svg]:size-3.5",
        isHighlighted
          ? "bg-brand text-brand-foreground"
          : "border bg-muted/60 text-muted-foreground"
      )}
    >
      {icon}
    </span>
    <div className="min-w-0 flex-1 pt-1.5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
        <p className="text-sm font-medium">{title}</p>
        <RelativeTime date={date} className="text-xs text-muted-foreground" />
      </div>
      {children}
    </div>
  </li>
)

const EmailEvent = ({ event }: { event: LeadEvent }) => {
  const subject = event.subject?.trim() || "(No subject)"
  const body = event.body?.trim()

  if (!body) {
    return (
      <p className="mt-1 text-sm break-words text-muted-foreground">
        {subject}
      </p>
    )
  }

  return (
    <details className="group mt-2 overflow-hidden rounded-lg border bg-muted/30">
      <summary className="flex cursor-pointer list-none items-center gap-2 px-3.5 py-2.5 text-sm outline-none transition-colors hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
        <span className="min-w-0 flex-1 truncate">{subject}</span>
        <ChevronRight
          aria-hidden="true"
          className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-90"
        />
      </summary>
      <p className="border-t px-3.5 py-3 text-sm leading-relaxed break-words whitespace-pre-wrap text-muted-foreground motion-safe:animate-fade-in">
        {body}
      </p>
    </details>
  )
}

type LeadTimelineProps = {
  events: LeadEvent[]
  lead: LeadDates
}

const LeadTimeline = ({ events, lead }: LeadTimelineProps) => (
  <LeadCard title="Timeline">
    <ol>
      {/* Not saved as an event, and always the last thing that happened */}
      {hasAppliedAgain(lead) ? (
        <TimelineItem
          icon={<RotateCcw />}
          title="Filled in the form again"
          date={lead.updated_at}
        />
      ) : null}
      {events.map((event) => {
        const label =
          EVENT_LABELS[event.event_type] ?? event.event_type.replace(/_/g, " ")
        const isEmail = event.event_type === "email_sent"
        const description =
          event.message ??
          (event.status ? getLeadStatusLabel(event.status) : null)

        return (
          <TimelineItem
            key={event.id}
            icon={isEmail ? <Send /> : <CircleDot />}
            title={event.actor ? `${label} by ${event.actor}` : label}
            date={event.created_at}
            isHighlighted={isEmail}
          >
            {isEmail ? (
              <EmailEvent event={event} />
            ) : description ? (
              <p className="mt-1 text-sm break-words text-muted-foreground">
                {description}
              </p>
            ) : null}
          </TimelineItem>
        )
      })}
      {/* New leads have no event of their own, so the list starts from here */}
      {events.some((event) => event.event_type === "created") ? null : (
        <TimelineItem
          icon={<UserPlus />}
          title="Lead came in"
          date={lead.created_at}
        />
      )}
    </ol>
  </LeadCard>
)

export default LeadTimeline
