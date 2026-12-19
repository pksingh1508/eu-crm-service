"use client"

import { useState } from "react"

import { Skeleton } from "@/components/ui/skeleton"
import { cn, formatNumber } from "@/lib/utils"
import type { ChartBucket } from "@/server/lib/dashboard"

const dayFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  timeZone: "UTC"
})

const formatDay = (day: string) => dayFormat.format(new Date(day))

const formatBucket = ({ from, to }: ChartBucket) =>
  from === to ? formatDay(from) : `${formatDay(from)} – ${formatDay(to)}`

// The top of the scale: the next round number with a round half
const getScaleTop = (value: number) => {
  const power = 10 ** Math.floor(Math.log10(Math.max(value, 1)))
  const step = [1, 2, 4, 6, 8, 10].find((option) => option * power >= value)
  return Math.max(2, (step ?? 10) * power)
}

type Comparison = "previous" | "other"

// Gold for what the chart is about, grey for whatever it's compared with
const barClassName =
  "min-w-0 max-w-5 flex-1 origin-bottom rounded-t-[3px] motion-safe:animate-grow-y motion-safe:transition-[height] motion-safe:duration-500 motion-safe:ease-out-expo"

type ActivityChartProps = {
  title: string
  // What the gold bars are, such as "Leads"
  mainLabel: string
  // What else they can be compared with, such as "Emails sent"
  otherLabel: string
  buckets: ChartBucket[]
  total: number
  days: number
  // The change since the period before
  children?: React.ReactNode
  className?: string
}

// The main chart of the dashboard, in black and gold like the login page, in
// both themes
export const ActivityChart = ({
  title,
  mainLabel,
  otherLabel,
  buckets,
  total,
  days,
  children,
  className
}: ActivityChartProps) => {
  const [comparison, setComparison] = useState<Comparison>("previous")
  const [activeIndex, setActiveIndex] = useState<number | null>(null)

  const options: { value: Comparison; label: string; legend: string }[] = [
    {
      value: "previous",
      label: "Period before",
      legend: `Previous ${days} days`
    },
    { value: "other", label: otherLabel, legend: otherLabel }
  ]
  const legend = options.find((option) => option.value === comparison)!.legend
  const top = getScaleTop(
    Math.max(
      ...buckets.flatMap((bucket) => [bucket.main, bucket[comparison]])
    )
  )
  const active = activeIndex === null ? null : buckets[activeIndex]
  const position =
    activeIndex === null ? 0 : (activeIndex + 0.5) / buckets.length

  return (
    <section
      aria-label={title}
      className={cn(
        "dark relative isolate flex flex-col overflow-hidden rounded-xl bg-[#0b0906] p-5 text-white shadow-sm ring-1 ring-inset ring-white/10 sm:p-6",
        className
      )}
    >
      <span
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(70%_110%_at_100%_0%,#5c3506_0%,#2f1c05_40%,#150d04_70%,transparent)]"
      />
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-sm text-white/75">{title}</h2>
          <div className="mt-1.5 flex flex-wrap items-baseline gap-x-3">
            <p className="text-5xl font-semibold tracking-tight">
              {formatNumber(total)}
            </p>
            {children}
          </div>
        </div>
        <div
          role="group"
          aria-label="Compare with"
          className="flex gap-1 rounded-lg bg-white/10 p-1"
        >
          {options.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              aria-pressed={comparison === value}
              onClick={() => setComparison(value)}
              className={cn(
                "h-7 rounded-md px-2.5 text-xs font-medium outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-brand",
                comparison === value
                  ? "bg-white/15 text-white"
                  : "text-white/70 hover:text-white"
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* The same numbers as the bars, for screen readers */}
      <ul className="sr-only">
        {buckets.map((bucket) => (
          <li key={bucket.from}>
            {formatBucket(bucket)}: {mainLabel} {formatNumber(bucket.main)},{" "}
            {legend} {formatNumber(bucket[comparison])}
          </li>
        ))}
      </ul>

      <div aria-hidden="true" className="mt-6 flex flex-1 flex-col">
        <div className="flex min-h-48 flex-1 gap-3">
          <div className="flex w-6 shrink-0 flex-col justify-between text-right text-[11px] leading-none text-white/60">
            <span>{formatNumber(top)}</span>
            <span>{formatNumber(top / 2)}</span>
            <span>0</span>
          </div>
          <div className="relative my-[5px] min-w-0 flex-1">
            <div className="absolute inset-0 flex flex-col justify-between">
              <span className="h-px bg-white/10" />
              <span className="h-px bg-white/10" />
              <span className="h-px bg-white/25" />
            </div>
            <div
              className="absolute inset-0 flex"
              onPointerLeave={() => setActiveIndex(null)}
            >
              {buckets.map((bucket, index) => (
                // The full column reacts to the pointer, not just the bars
                <div
                  key={bucket.from}
                  onPointerEnter={() => setActiveIndex(index)}
                  className={cn(
                    "flex min-w-0 flex-1 items-end justify-center gap-0.5 rounded-t transition-colors duration-150",
                    buckets.length > 10 ? "px-px sm:px-[3px]" : "px-1.5",
                    index === activeIndex && "bg-white/[0.07]"
                  )}
                >
                  <span
                    // A new key, so the bars grow again
                    key={comparison}
                    className={cn(barClassName, "bg-white/40")}
                    style={{
                      height: `${(bucket[comparison] / top) * 100}%`,
                      animationDelay: `${index * 12}ms`
                    }}
                  />
                  <span
                    className={cn(barClassName, "bg-brand")}
                    style={{
                      height: `${(bucket.main / top) * 100}%`,
                      animationDelay: `${100 + index * 12}ms`
                    }}
                  />
                </div>
              ))}
            </div>
            {active ? (
              <div
                className="pointer-events-none absolute -top-2 z-10 w-max rounded-lg border border-white/15 bg-[#17130d] px-3 py-2 text-xs shadow-lg"
                style={{
                  left: `${position * 100}%`,
                  // Stays inside the card at both ends
                  translate: `${position * -100}% 0`
                }}
              >
                <p className="font-medium">{formatBucket(active)}</p>
                <p className="mt-1.5 flex items-center gap-2 text-white/75">
                  <span className="size-2 rounded-[2px] bg-brand" />
                  {mainLabel}
                  <span className="ml-auto pl-4 font-semibold text-white">
                    {formatNumber(active.main)}
                  </span>
                </p>
                <p className="mt-1 flex items-center gap-2 text-white/75">
                  <span className="size-2 rounded-[2px] bg-white/40" />
                  {legend}
                  <span className="ml-auto pl-4 font-semibold text-white">
                    {formatNumber(active[comparison])}
                  </span>
                </p>
              </div>
            ) : null}
          </div>
        </div>
        <div className="mt-2 flex justify-between pl-9 text-[11px] text-white/60">
          <span>{formatDay(buckets[0].from)}</span>
          <span>Today</span>
        </div>
        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1 pl-9 text-xs text-white/75">
          <span className="flex items-center gap-2">
            <span className="size-2 rounded-[2px] bg-brand" />
            {mainLabel}
          </span>
          <span className="flex items-center gap-2">
            <span className="size-2 rounded-[2px] bg-white/40" />
            {legend}
          </span>
        </div>
      </div>
    </section>
  )
}

export const ActivityChartSkeleton = ({ className }: { className?: string }) => (
  <div
    className={cn(
      "flex flex-col rounded-xl border bg-card p-5 shadow-xs sm:p-6",
      className
    )}
  >
    <div className="flex items-start justify-between gap-4">
      <div>
        <Skeleton className="mt-1 h-3.5 w-20" />
        <Skeleton className="mt-3 h-10 w-28" />
      </div>
      <Skeleton className="h-9 w-44 rounded-lg" />
    </div>
    <Skeleton className="mt-6 min-h-60 flex-1" />
  </div>
)
