import { Skeleton } from "@/components/ui/skeleton"
import { formatNumber } from "@/lib/utils"
import type { EmailActivitySummary } from "@/server/email-activity/queries"

const listClassName =
  "grid grid-cols-2 gap-px overflow-hidden rounded-xl border bg-border shadow-xs @3xl:grid-cols-4"
const itemClassName = "bg-card px-5 py-4"

const compareWeeks = (week: number, before: number) => {
  if (week === before) return "Same as the week before"
  const difference = formatNumber(Math.abs(week - before))
  return `${difference} ${week > before ? "more" : "fewer"} than the week before`
}

// The four numbers above the list. They follow the sender filter only.
export const EmailSummary = ({
  summary,
  senderName
}: {
  summary: EmailActivitySummary
  // Null for everyone
  senderName: string | null
}) => {
  const items = [
    { label: "Today", value: summary.today, hint: "Since midnight UTC" },
    {
      label: "Last 7 days",
      value: summary.week,
      hint: compareWeeks(summary.week, summary.weekBefore)
    },
    {
      label: "Last 30 days",
      value: summary.month,
      hint: `About ${formatNumber(Math.round(summary.month / 30))} a day`
    },
    {
      label: "All time",
      value: summary.total,
      hint: senderName ? `Sent by ${senderName}` : "Sent by everyone"
    }
  ]

  return (
    <dl className={`${listClassName} motion-safe:animate-fade-in-up`}>
      {items.map(({ label, value, hint }) => (
        <div key={label} className={itemClassName}>
          <dt className="text-sm text-muted-foreground">{label}</dt>
          <dd className="mt-1 text-2xl font-semibold tracking-tight">
            {formatNumber(value)}
          </dd>
          <dd className="mt-0.5 truncate text-xs text-muted-foreground">
            {hint}
          </dd>
        </div>
      ))}
    </dl>
  )
}

export const EmailSummarySkeleton = () => (
  <div className={listClassName}>
    {Array.from({ length: 4 }, (_, index) => (
      <div key={index} className={itemClassName}>
        <div className="flex h-5 items-center">
          <Skeleton className="h-3.5 w-20" />
        </div>
        <div className="mt-1 flex h-8 items-center">
          <Skeleton className="h-6 w-16" />
        </div>
        <div className="mt-0.5 flex h-4 items-center">
          <Skeleton className="h-3 w-28" />
        </div>
      </div>
    ))}
  </div>
)
