import { Skeleton } from "@/components/ui/skeleton"

import TeamHeader from "./ui/team-header"
import { TeamListSkeleton } from "./ui/team-list"

// Shown right away when opening Team, while the members load
const TeamLoading = () => (
  <div className="@container space-y-6">
    <TeamHeader>
      <Skeleton className="h-10 w-full rounded-lg sm:w-36" />
    </TeamHeader>
    <p role="status" className="sr-only">
      Loading the team…
    </p>
    <TeamListSkeleton />
  </div>
)

export default TeamLoading
