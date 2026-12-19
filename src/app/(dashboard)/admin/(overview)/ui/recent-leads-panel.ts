import { Inbox } from "lucide-react"

import { LEADS_PATH } from "@/lib/leads"

// Shared by the page and its loading state
export const recentLeadsPanel = {
  title: "Recent leads",
  description: "The latest people who got in touch",
  href: LEADS_PATH,
  empty: {
    icon: Inbox,
    title: "No leads yet",
    description: "New leads will appear here as soon as they're captured."
  }
}
