import { RotateCcw } from "lucide-react"

import { formatUtcDateTime } from "@/lib/dates"
import { hasAppliedAgain, type LeadDates } from "@/lib/leads"
import { cn } from "@/lib/utils"

// For a new lead that isn't new to the team: it filled in the form before, and
// may have had an email already. Shows the fallback for every other lead.
export const AppliedAgain = ({
  lead,
  fallback = null,
  className
}: {
  lead: LeadDates
  fallback?: React.ReactNode
  className?: string
}) =>
  hasAppliedAgain(lead) ? (
    <span
      title={`First came in on ${formatUtcDateTime(
        lead.created_at
      )}, filled in the form again on ${formatUtcDateTime(lead.updated_at)}`}
      className={cn(
        "inline-flex items-center gap-1 whitespace-nowrap text-xs font-medium text-brand-ink",
        className
      )}
    >
      <RotateCcw aria-hidden="true" className="size-3 shrink-0" />
      Applied again
    </span>
  ) : (
    fallback
  )
