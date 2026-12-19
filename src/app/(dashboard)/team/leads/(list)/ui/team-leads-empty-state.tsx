import { CircleCheck, Inbox, MailX } from "lucide-react"

import EmptyState from "@/components/ui/empty-state"
import type { LeadStatusFilter } from "@/lib/leads"

const emptyStates = {
  all: {
    icon: Inbox,
    title: "No leads yet",
    description: "New leads will show up here as soon as they come in."
  },
  new: {
    icon: CircleCheck,
    title: "All caught up",
    description: "There are no new leads waiting right now."
  },
  "email-send": {
    icon: MailX,
    title: "No emails sent yet",
    description: "Leads you email will show up here."
  }
}

const TeamLeadsEmptyState = ({ status }: { status: LeadStatusFilter }) => (
  <EmptyState {...emptyStates[status]} />
)

export default TeamLeadsEmptyState
