import { CircleCheck } from "lucide-react"

import { buildTeamLeadsHref } from "@/lib/leads"

// Shared by the page and its loading state
export const leadsQueuePanel = {
  title: "Leads to email",
  description: "The latest leads without an email",
  href: buildTeamLeadsHref({ status: "new" }),
  empty: {
    icon: CircleCheck,
    title: "All caught up",
    description: "There are no new leads waiting right now."
  }
}
