import { formatTimeSince, formatUtcDateTime } from "@/lib/dates"
import { getLeadStatusLabel, getLeadWait, type LeadWait } from "@/lib/leads"
import { cn } from "@/lib/utils"

const waitDotClassNames: Record<LeadWait, string> = {
  fresh: "bg-brand",
  late: "bg-warning",
  overdue: "bg-destructive"
}

// "Waiting 2 days" for a lead nobody has emailed yet. Only the dot turns amber
// after a day and red after three, so a long list stays calm. Other leads show
// their status. Like RelativeTime, render it
// on the server or after the page has loaded.
export const LeadState = ({
  status,
  waitingSince,
  className
}: {
  status: string | null
  waitingSince: string
  className?: string
}) => {
  const isWaiting = status === "new"

  return (
    <span
      title={
        isWaiting ? `Waiting since ${formatUtcDateTime(waitingSince)}` : undefined
      }
      className={cn(
        "inline-flex items-center gap-2 whitespace-nowrap text-sm",
        isWaiting ? "font-medium text-foreground" : "text-muted-foreground",
        className
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "size-2 shrink-0 rounded-full",
          isWaiting
            ? waitDotClassNames[getLeadWait(waitingSince)]
            : "bg-foreground/20"
        )}
      />
      {isWaiting
        ? `Waiting ${formatTimeSince(waitingSince)}`
        : getLeadStatusLabel(status)}
    </span>
  )
}
