"use client"

import { useUrlState } from "@/components/list/url-state"
import { cn } from "@/lib/utils"

// Dims while the numbers for another period load
const DashboardContent = ({ children }: { children: React.ReactNode }) => {
  const { isPending } = useUrlState()

  return (
    <div
      aria-busy={isPending}
      className={cn(
        "space-y-4 transition-opacity duration-200 md:space-y-6",
        isPending && "pointer-events-none opacity-50 delay-150"
      )}
    >
      {children}
    </div>
  )
}

export default DashboardContent
