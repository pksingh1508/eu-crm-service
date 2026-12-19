import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { Skeleton } from "@/components/ui/skeleton"
import { cn, formatNumber } from "@/lib/utils"

type WaitingLeadsCardProps = {
  count: number
  newToday: number
  className?: string
}

// The number that tells a team member what to do next, so it stands out: black
// and gold like the login page, in both themes
export const WaitingLeadsCard = ({
  count,
  newToday,
  className
}: WaitingLeadsCardProps) => (
  <Link
    href="/team/leads?status=new"
    className={cn(
      "group relative isolate flex min-h-44 flex-col overflow-hidden rounded-xl bg-[#0b0906] p-5 text-white shadow-sm outline-none ring-1 ring-inset ring-white/10 transition-[translate,box-shadow] duration-300 ease-out hover:-translate-y-0.5 hover:shadow-lg focus-visible:ring-2 focus-visible:ring-brand",
      className
    )}
  >
    <span
      aria-hidden="true"
      className="absolute inset-0 -z-10 origin-top-right bg-[radial-gradient(75%_150%_at_100%_0%,#facc05_0%,#c98a08_18%,#6b3d05_42%,#2a1803_62%,transparent_82%)] transition-transform duration-1000 ease-out-expo group-hover:scale-110 motion-reduce:transition-none"
    />
    <p className="text-sm font-medium text-white/75">New leads</p>
    <p className="mt-2 text-5xl font-semibold tracking-tight tabular-nums">
      {formatNumber(count)}
    </p>
    <p className="mt-1.5 text-xs text-white/75">
      Waiting for a first email
      {newToday > 0
        ? ` · ${formatNumber(newToday)} in the last 24 hours`
        : null}
    </p>
    <span className="mt-auto flex items-center gap-2 pt-5 text-sm font-medium text-brand">
      {count > 0 ? "Email your new leads" : "View leads"}
      <ArrowRight
        aria-hidden="true"
        className="size-4 transition-transform duration-300 ease-out-expo group-hover:translate-x-1"
      />
    </span>
  </Link>
)

export const WaitingLeadsCardSkeleton = ({
  className
}: {
  className?: string
}) => (
  <div
    className={cn(
      "flex min-h-44 flex-col rounded-xl border bg-card p-5 shadow-xs",
      className
    )}
  >
    <div className="flex h-5 items-center">
      <Skeleton className="h-3.5 w-20" />
    </div>
    <div className="mt-2 flex h-12 items-center">
      <Skeleton className="h-10 w-32" />
    </div>
    <div className="mt-1.5 flex h-4 items-center">
      <Skeleton className="h-3 w-56 max-w-full" />
    </div>
    <div className="mt-auto flex h-10 items-end">
      <Skeleton className="h-3.5 w-40" />
    </div>
  </div>
)
