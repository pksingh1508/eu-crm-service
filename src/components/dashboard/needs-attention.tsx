import Link from "next/link"
import {
  ArrowRight,
  CircleCheck,
  Clock,
  TriangleAlert,
  type LucideIcon
} from "lucide-react"

import { Skeleton } from "@/components/ui/skeleton"
import { cn, formatNumber } from "@/lib/utils"

export type AttentionItem = {
  icon: LucideIcon
  // Shown in front of the text. Items that count nothing are left out.
  count?: number
  text: string
  // Where it can be solved, if this person can solve it
  href?: string
}

export const getLateLeadsItem = (
  count: number,
  href: string
): AttentionItem => ({
  icon: Clock,
  count,
  text: `${count === 1 ? "lead has" : "leads have"} waited over 24 hours`,
  href
})

const itemClassName = "flex h-full items-center gap-3 px-5 py-3.5 text-sm"

const ItemContent = ({ icon: Icon, count, text }: AttentionItem) => (
  <>
    <Icon aria-hidden="true" className="size-4 shrink-0 text-warning" />
    <span className="min-w-0 flex-1 text-foreground/80">
      {count ? (
        <span className="font-semibold text-foreground">
          {formatNumber(count)}{" "}
        </span>
      ) : null}
      {text}
    </span>
  </>
)

export const NeedsAttention = ({
  items: allItems,
  isIncomplete
}: {
  items: AttentionItem[]
  // Some of the numbers on the page couldn't be loaded
  isIncomplete: boolean
}) => {
  const items = allItems.filter(({ count }) => count !== 0)

  if (isIncomplete) {
    return (
      <p
        role="alert"
        className="flex items-center gap-2.5 rounded-xl border border-destructive/30 bg-destructive/5 px-5 py-3.5 text-sm"
      >
        <TriangleAlert
          aria-hidden="true"
          className="size-4 shrink-0 text-destructive"
        />
        Some numbers couldn&apos;t be loaded, so this page may be wrong. Please
        reload it in a moment.
      </p>
    )
  }

  if (items.length === 0) {
    return (
      <p className="flex items-center gap-2.5 rounded-xl border bg-card px-5 py-3.5 text-sm text-muted-foreground shadow-xs motion-safe:animate-fade-in-up">
        <CircleCheck
          aria-hidden="true"
          className="size-4 shrink-0 text-success"
        />
        You&apos;re all caught up. Nothing needs your attention.
      </p>
    )
  }

  return (
    <section
      aria-label="Needs attention"
      className="overflow-hidden rounded-xl border border-warning/30 bg-[color-mix(in_oklab,var(--warning)_5%,var(--card))] shadow-xs motion-safe:animate-fade-in-up"
    >
      <ul className="grid divide-y divide-warning/20 @3xl:auto-cols-fr @3xl:grid-flow-col @3xl:divide-x @3xl:divide-y-0">
        {items.map((item) => (
          <li key={item.text}>
            {item.href ? (
              <Link
                href={item.href}
                className={cn(
                  itemClassName,
                  "group outline-none transition-colors duration-150 hover:bg-warning/5 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                )}
              >
                <ItemContent {...item} />
                <ArrowRight
                  aria-hidden="true"
                  className="size-4 shrink-0 text-muted-foreground transition duration-200 group-hover:translate-x-0.5 group-hover:text-foreground"
                />
              </Link>
            ) : (
              <p className={itemClassName}>
                <ItemContent {...item} />
              </p>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}

export const NeedsAttentionSkeleton = () => (
  <div className="rounded-xl border bg-card px-5 py-4 shadow-xs">
    <Skeleton className="h-4 w-64 max-w-full" />
  </div>
)
