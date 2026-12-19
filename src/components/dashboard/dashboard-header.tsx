"use client"

import { useSyncExternalStore } from "react"

import { useUrlState } from "@/components/list/url-state"
import SegmentedControl from "@/components/ui/segmented-control"
import { Skeleton } from "@/components/ui/skeleton"
import { DASHBOARD_RANGES, type DashboardSearchParams } from "@/lib/dashboard"

const subscribe = () => () => {}

const formatToday = (timeZone?: string) =>
  new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone
  }).format(new Date())

const layoutClassName =
  "flex flex-col gap-4 @3xl:flex-row @3xl:items-end @3xl:justify-between"
const titleClassName = "text-2xl font-semibold tracking-tight sm:text-3xl"

const DashboardHeader = ({ firstName }: { firstName: string | null }) => {
  const { params, navigate } = useUrlState<DashboardSearchParams>()
  // The viewer's own date, which around midnight isn't the server's
  const today = useSyncExternalStore(
    subscribe,
    () => formatToday(),
    () => formatToday("UTC")
  )

  return (
    <div className={layoutClassName}>
      <div className="min-w-0 space-y-1.5">
        <h1 className={`${titleClassName} break-words`}>
          Welcome back{firstName ? `, ${firstName}` : ""}
        </h1>
        <p className="text-sm text-muted-foreground">{today}</p>
      </div>
      <SegmentedControl
        label="Period"
        value={params.range}
        onValueChange={(range) => navigate({ range })}
        options={DASHBOARD_RANGES}
      />
    </div>
  )
}

export const DashboardHeaderSkeleton = () => (
  <div className={layoutClassName}>
    <div className="space-y-1.5">
      <h1 className="sr-only">Dashboard</h1>
      <div className="flex h-8 items-center sm:h-9">
        <Skeleton className="h-7 w-64 max-w-full" />
      </div>
      <div className="flex h-5 items-center">
        <Skeleton className="h-3.5 w-48" />
      </div>
    </div>
    <Skeleton className="h-[42px] w-full rounded-lg @3xl:w-64" />
  </div>
)

export default DashboardHeader
