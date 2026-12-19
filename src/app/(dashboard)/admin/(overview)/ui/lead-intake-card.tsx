import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { Skeleton } from "@/components/ui/skeleton"
import { cn, formatNumber } from "@/lib/utils"
import type { DayCount } from "@/server/admin-dashboard/queries"

const dayFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  timeZone: "UTC"
})

const formatDay = (day: string) => dayFormat.format(new Date(day))

const formatLeads = (count: number) =>
  `${formatNumber(count)} ${count === 1 ? "lead" : "leads"}`

const LeadsPerDayChart = ({ days }: { days: DayCount[] }) => {
  const topCount = Math.max(1, ...days.map((day) => day.count))

  return (
    <figure className="group/chart relative flex min-w-0 flex-col">
      <figcaption className="text-xs text-white/75 transition-opacity duration-150 group-hover/chart:opacity-0">
        Leads per day
      </figcaption>

      {/* The same numbers as the bars, for screen readers */}
      <ul className="sr-only">
        {days.map(({ day, count }) => (
          <li key={day}>
            {formatDay(day)}: {formatLeads(count)}
          </li>
        ))}
      </ul>

      <div
        aria-hidden="true"
        className="mt-3 flex h-20 @lg:h-auto @lg:min-h-20 @lg:flex-1"
      >
        {days.map(({ day, count }, index) => (
          // The full column reacts to the pointer, not just the bar
          <div key={day} className="group/day flex flex-1 items-end px-px">
            {/* Takes the caption's place while a day is hovered */}
            <p className="pointer-events-none absolute inset-x-0 top-0 text-xs text-white/75 opacity-0 group-hover/day:opacity-100">
              <span className="font-semibold text-white">
                {formatLeads(count)}
              </span>{" "}
              · {formatDay(day)}
            </p>
            <div
              className={cn(
                "mx-auto w-full max-w-6 origin-bottom transition-colors duration-150 motion-safe:animate-grow-y",
                count > 0
                  ? "min-h-1 rounded-t bg-brand group-hover/day:bg-white"
                  : "h-0.5 bg-white/20 group-hover/day:bg-white/60"
              )}
              style={{
                height:
                  count > 0 ? `${(count / topCount) * 100}%` : undefined,
                animationDelay: `${200 + index * 30}ms`
              }}
            />
          </div>
        ))}
      </div>

      <div
        aria-hidden="true"
        className="flex justify-between border-t border-white/15 pt-2 text-xs text-white/75"
      >
        <span>{formatDay(days[0].day)}</span>
        <span>Today</span>
      </div>
    </figure>
  )
}

type LeadIntakeCardProps = {
  count: number
  comparison: string
  days: DayCount[]
  className?: string
}

const cardLayoutClassName =
  "grid min-h-44 flex-1 gap-6 p-5 @lg:grid-cols-2 @lg:gap-8"

// The main number of the dashboard, in black and gold like the team's
// dashboard and the login page, in both themes
export const LeadIntakeCard = ({
  count,
  comparison,
  days,
  className
}: LeadIntakeCardProps) => (
  <div
    className={cn(
      "@container relative isolate flex flex-col overflow-hidden rounded-xl bg-[#0b0906] text-white shadow-sm ring-1 ring-inset ring-white/10",
      className
    )}
  >
    {/* Darker than the team's card, so the gold bars stay easy to read */}
    <span
      aria-hidden="true"
      className="absolute inset-0 -z-10 bg-[radial-gradient(80%_150%_at_100%_0%,#6b3d05_0%,#3d2304_40%,#1c1003_65%,transparent_88%)]"
    />
    <div className={cardLayoutClassName}>
      <div className="flex flex-col">
        <h2 className="text-sm font-medium text-white/75">
          New leads this week
        </h2>
        <p className="mt-2 text-5xl font-semibold tracking-tight">
          {formatNumber(count)}
        </p>
        <p className="mt-1.5 text-xs text-white/75">{comparison}</p>
        <Link
          href="/admin/leads"
          className="group mt-auto flex items-center gap-2 self-start rounded-sm pt-5 text-sm font-medium text-brand outline-none focus-visible:ring-2 focus-visible:ring-brand"
        >
          View all leads
          <ArrowRight
            aria-hidden="true"
            className="size-4 transition-transform duration-300 ease-out-expo group-hover:translate-x-1"
          />
        </Link>
      </div>
      <LeadsPerDayChart days={days} />
    </div>
  </div>
)

export const LeadIntakeCardSkeleton = ({
  className
}: {
  className?: string
}) => (
  <div
    className={cn(
      "@container flex flex-col rounded-xl bg-card shadow-xs ring-1 ring-inset ring-border",
      className
    )}
  >
    <div className={cardLayoutClassName}>
      <div className="flex flex-col">
        <div className="flex h-5 items-center">
          <Skeleton className="h-3.5 w-32" />
        </div>
        <div className="mt-2 flex h-12 items-center">
          <Skeleton className="h-10 w-28" />
        </div>
        <div className="mt-1.5 flex h-4 items-center">
          <Skeleton className="h-3 w-40" />
        </div>
        <div className="mt-auto flex h-10 items-end">
          <Skeleton className="h-3.5 w-28" />
        </div>
      </div>
      <div className="flex flex-col">
        <div className="flex h-4 items-center">
          <Skeleton className="h-3 w-24" />
        </div>
        <Skeleton className="mt-3 h-20 @lg:h-auto @lg:min-h-20 @lg:flex-1" />
        <div className="flex h-[25px] items-end justify-between">
          <Skeleton className="h-3 w-10" />
          <Skeleton className="h-3 w-10" />
        </div>
      </div>
    </div>
  </div>
)
