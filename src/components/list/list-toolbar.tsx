import { Skeleton } from "@/components/ui/skeleton"

// Above a list: the search box and the filters, on one row when there's room
export const listToolbarClassName =
  "flex flex-col gap-3 border-b p-3 @3xl:flex-row @3xl:flex-wrap @3xl:items-center @3xl:justify-between"

// For more than one filter in the toolbar
export const listFiltersClassName =
  "flex flex-col gap-3 @xl:flex-row @xl:items-center"

export const ListToolbarSkeleton = ({
  hasSelect,
  children
}: {
  hasSelect?: boolean
  // More rows, below the search box
  children?: React.ReactNode
}) => (
  <div className={listToolbarClassName}>
    <Skeleton className="h-10 w-full rounded-lg @3xl:max-w-sm" />
    <div className={listFiltersClassName}>
      {hasSelect ? (
        <Skeleton className="h-10 w-full rounded-lg @xl:w-44 @xl:shrink-0 @5xl:w-52" />
      ) : null}
      <Skeleton className="h-[42px] w-full rounded-lg @3xl:w-80" />
    </div>
    {children}
  </div>
)

// For the column names of a list, which stay in view while scrolling. The line
// below is a shadow, as a table's own borders don't stick.
export const stickyHeadClassName =
  "sticky top-14 z-10 bg-[color-mix(in_oklab,var(--muted)_40%,var(--card))] shadow-[inset_0_-1px_0_var(--border)] md:top-0 md:@3xl:top-(--toolbar-height,0px)"
