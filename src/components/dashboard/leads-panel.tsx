import type { LucideIcon } from "lucide-react"

import { AppliedAgain } from "@/components/leads/applied-again"
import { LeadPanelProvider, LeadPanelRow } from "@/components/leads/lead-panel"
import { LeadState } from "@/components/leads/lead-state"
import EmptyState from "@/components/ui/empty-state"
import InitialsAvatar from "@/components/ui/initials-avatar"
import RelativeTime from "@/components/ui/relative-time"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"
import type { LeadListItem } from "@/server/leads/queries"

import {
  DashboardPanel,
  panelRowClassName,
  panelRowHoverClassName
} from "./dashboard-panel"

type LeadsPanelProps = {
  title: string
  description: string
  href: string
  leads: LeadListItem[]
  // Shown when there are no leads
  empty: { icon: LucideIcon; title: string; description: string }
  className?: string
}

// A short list of leads that open next to the page
export const LeadsPanel = ({
  leads,
  empty,
  ...panel
}: LeadsPanelProps) => (
  <DashboardPanel {...panel}>
    {leads.length === 0 ? (
      <EmptyState className="flex-1" {...empty} />
    ) : (
      // A click opens the lead on this page
      <LeadPanelProvider leads={leads}>
        <ul className="flex flex-1 flex-col divide-y">
          {leads.map((lead) => (
            <LeadPanelRow
              as="li"
              key={lead.id}
              leadId={lead.id}
              className={cn(
                panelRowClassName,
                panelRowHoverClassName,
                "flex-1"
              )}
            >
              <InitialsAvatar name={lead.name} className="size-9" />
              <div className="min-w-0 flex-1">
                <button
                  type="button"
                  aria-haspopup="dialog"
                  data-lead-id={lead.id}
                  className="block max-w-full truncate rounded-sm text-left text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {lead.name}
                </button>
                <p className="truncate text-xs text-muted-foreground">
                  {lead.message ?? lead.company ?? lead.email ?? "No message"}
                </p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-0.5">
                <LeadState
                  status={lead.status}
                  waitingSince={lead.updated_at}
                  className="text-xs leading-5"
                />
                <AppliedAgain
                  lead={lead}
                  fallback={
                    <RelativeTime
                      date={lead.created_at}
                      className="text-xs text-muted-foreground"
                    />
                  }
                />
              </div>
            </LeadPanelRow>
          ))}
        </ul>
      </LeadPanelProvider>
    )}
  </DashboardPanel>
)

export const LeadsPanelSkeleton = ({
  rows,
  ...panel
}: Pick<LeadsPanelProps, "title" | "description" | "href" | "className"> & {
  rows: number
}) => (
  <DashboardPanel {...panel}>
    <ul className="flex flex-1 flex-col divide-y">
      {Array.from({ length: rows }, (_, index) => (
        <li key={index} className={cn(panelRowClassName, "flex-1")}>
          <Skeleton className="size-9 shrink-0 rounded-full" />
          <div className="min-w-0 flex-1">
            <div className="flex h-5 items-center">
              <Skeleton className="h-3.5 w-32" />
            </div>
            <div className="flex h-4 items-center">
              <Skeleton className="h-3 w-56 max-w-full" />
            </div>
          </div>
          <Skeleton className="h-3.5 w-24 shrink-0" />
        </li>
      ))}
    </ul>
  </DashboardPanel>
)
