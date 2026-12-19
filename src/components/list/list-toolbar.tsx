import { Skeleton } from "@/components/ui/skeleton"

// Above a list: the search box and the filters, on one row when there's room
export const listToolbarClassName =
  "flex flex-col gap-3 border-b p-3 @3xl:flex-row @3xl:items-center @3xl:justify-between"

// For more than one filter in the toolbar
export const listFiltersClassName =
  "flex flex-col gap-3 @xl:flex-row @xl:items-center"

export const ListToolbarSkeleton = ({ hasSelect }: { hasSelect?: boolean }) => (
  <div className={listToolbarClassName}>
    <Skeleton className="h-10 w-full rounded-lg @3xl:max-w-sm" />
    <div className={listFiltersClassName}>
      {hasSelect ? (
        <Skeleton className="h-10 w-full rounded-lg @xl:w-44 @xl:shrink-0 @5xl:w-52" />
      ) : null}
      <Skeleton className="h-[42px] w-full rounded-lg @3xl:w-80" />
    </div>
  </div>
)
