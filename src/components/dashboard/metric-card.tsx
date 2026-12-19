import { ArrowDown, ArrowUp, type LucideIcon } from "lucide-react"

import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

import type { Change } from "./changes"

export const ChangeLabel = ({
  change,
  className
}: {
  change: Change
  className?: string
}) => {
  const Icon = change.direction === "up" ? ArrowUp : ArrowDown

  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 whitespace-nowrap text-xs font-semibold",
        change.isGood ? "text-success" : "text-destructive",
        className
      )}
    >
      <Icon aria-hidden="true" className="size-3.5" />
      <span className="sr-only">
        {change.direction === "up" ? "Up" : "Down"}{" "}
      </span>
      {change.text}
    </span>
  )
}

type MetricCardProps = {
  icon: LucideIcon
  label: string
  value: string
  change?: Change | null
  hint: string
  className?: string
  style?: React.CSSProperties
}

const gridClassName =
  "grid grid-cols-2 gap-3 @md:gap-4 md:gap-6 @4xl:grid-cols-4"
const cardClassName = "rounded-xl border bg-card p-4 shadow-xs @md:p-5"

const MetricCard = ({
  icon: Icon,
  label,
  value,
  change,
  hint,
  className,
  style
}: MetricCardProps) => (
  <div className={cn(cardClassName, className)} style={style}>
    <div className="flex items-center gap-2 text-sm text-muted-foreground">
      <Icon aria-hidden="true" className="hidden size-4 shrink-0 @md:block" />
      <h2 className="truncate">{label}</h2>
    </div>
    <div className="mt-3 flex flex-wrap items-baseline gap-x-2.5">
      <p className="text-3xl font-semibold tracking-tight">{value}</p>
      {change ? <ChangeLabel change={change} /> : null}
    </div>
    <p className="mt-1.5 text-xs text-muted-foreground">{hint}</p>
  </div>
)

const MetricCardSkeleton = () => (
  <div className={cardClassName}>
    <div className="flex h-5 items-center">
      <Skeleton className="h-3.5 w-28" />
    </div>
    <div className="mt-3 flex h-9 items-center">
      <Skeleton className="h-7 w-20" />
    </div>
    <div className="mt-1.5 flex h-4 items-center">
      <Skeleton className="h-3 w-32" />
    </div>
  </div>
)

// The key numbers, four in a row when there's room
export const MetricCards = ({
  metrics
}: {
  metrics: Omit<MetricCardProps, "className" | "style">[]
}) => (
  <section aria-label="Key metrics" className={gridClassName}>
    {metrics.map((metric, index) => (
      <MetricCard
        key={metric.label}
        {...metric}
        className="motion-safe:animate-fade-in-up"
        style={{ animationDelay: `${(index + 1) * 60}ms` }}
      />
    ))}
  </section>
)

export const MetricCardsSkeleton = () => (
  <div className={gridClassName}>
    {Array.from({ length: 4 }, (_, index) => (
      <MetricCardSkeleton key={index} />
    ))}
  </div>
)
