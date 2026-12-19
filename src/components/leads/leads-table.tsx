import { Inbox, SearchX } from "lucide-react"
import { Fragment } from "react"

import ClearFiltersButton from "@/components/list/clear-filters-button"
import { stickyHeadClassName } from "@/components/list/list-toolbar"
import EmptyState from "@/components/ui/empty-state"
import InitialsAvatar from "@/components/ui/initials-avatar"
import RelativeTime from "@/components/ui/relative-time"
import { Skeleton } from "@/components/ui/skeleton"
import { getLeadStatusLabel, type LeadStatusFilter } from "@/lib/leads"
import { cn, formatNumber } from "@/lib/utils"
import type { LeadListItem } from "@/server/leads/queries"

import { AppliedAgain } from "./applied-again"
import { LeadPanelProvider, LeadPanelRow } from "./lead-panel"
import LeadRowActions from "./lead-row-actions"
import { LeadState } from "./lead-state"

// "all" for administrators, "own" for a team member: the new leads and the
// ones they emailed themselves
type Scope = "all" | "own"

// On narrow screens only the Lead column shows, with the status and date
// inside it; the other columns appear as the content area gets wider.
const columns = {
  about: "hidden @5xl:table-cell",
  phone: "hidden @3xl:table-cell",
  status: "hidden @2xl:table-cell",
  added: "hidden text-right @2xl:table-cell"
}

const headCellClassName =
  "h-10 whitespace-nowrap px-5 text-left align-middle text-xs font-medium text-muted-foreground"
const cellClassName = "px-5 py-3 align-middle"
// The widest column takes whatever is left; long texts are cut off with "…"
// instead of stretching the table
const leadCellClassName = cn(
  cellClassName,
  "w-full max-w-0 @5xl:w-64 @5xl:min-w-64 @5xl:max-w-64"
)
const aboutCellClassName = cn(cellClassName, columns.about, "w-full max-w-0")

type StatusGroup = "new" | "email-send" | "other"

const statusGroupOf = (status: string | null): StatusGroup =>
  status === "new" || status === "email-send" ? status : "other"

const groupLabels: Record<StatusGroup, string> = {
  new: getLeadStatusLabel("new"),
  "email-send": getLeadStatusLabel("email-send"),
  other: "Other statuses"
}

const LeadsTableHead = () => (
  <thead className={cn("hidden @2xl:table-header-group", stickyHeadClassName)}>
    <tr>
      <th scope="col" className={headCellClassName}>
        Lead
      </th>
      <th scope="col" className={cn(headCellClassName, columns.about)}>
        Company and message
      </th>
      <th scope="col" className={cn(headCellClassName, columns.phone)}>
        Phone
      </th>
      <th scope="col" className={cn(headCellClassName, columns.status)}>
        Status
      </th>
      <th scope="col" className={cn(headCellClassName, columns.added)}>
        Added
      </th>
    </tr>
  </thead>
)

const StatusGroupRow = ({ label, count }: { label: string; count: number }) => (
  <tr className="border-b bg-muted/30 motion-safe:animate-fade-in">
    <th
      colSpan={5}
      scope="colgroup"
      className="px-5 py-2 text-left text-xs font-medium text-muted-foreground"
    >
      {label}{" "}
      <span className="text-muted-foreground/70">
        · {formatNumber(count)}
      </span>
    </th>
  </tr>
)

// Below the status: that the lead applied again, or who sent the email (when, if
// it's always the viewer)
const StatusDetail = ({ lead, scope }: { lead: LeadListItem; scope: Scope }) => {
  if (lead.status === "new") {
    return <AppliedAgain lead={lead} className="pl-4" />
  }

  const detail =
    scope === "own" ? (
      <RelativeTime date={lead.updated_at} />
    ) : lead.send_by ? (
      `by ${lead.send_by}`
    ) : null

  return detail ? (
    <p className="max-w-40 truncate pl-4 text-xs text-muted-foreground">
      {detail}
    </p>
  ) : null
}

const LeadRow = ({
  lead,
  index,
  scope
}: {
  lead: LeadListItem
  index: number
  scope: Scope
}) => (
  <LeadPanelRow
    leadId={lead.id}
    className="border-b transition-colors duration-150 last:border-b-0 hover:bg-muted/40 motion-safe:animate-fade-in"
    // The first rows fade in one after another
    style={{ animationDelay: `${Math.min(index, 12) * 25}ms` }}
  >
    <td className={leadCellClassName}>
      <div className="flex items-center gap-3">
        <InitialsAvatar name={lead.name} className="size-9" />
        <div className="min-w-0 flex-1">
          <button
            type="button"
            aria-haspopup="dialog"
            data-lead-id={lead.id}
            className="block max-w-full truncate rounded-sm text-left font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {lead.name}
          </button>
          <p className="truncate text-xs text-muted-foreground">
            {lead.email ?? "No email"}
          </p>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1 @2xl:hidden">
          <LeadState
            status={lead.status}
            waitingSince={lead.updated_at}
            className="text-xs"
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
      </div>
    </td>
    <td className={aboutCellClassName}>
      {lead.company ? (
        <p className="truncate text-foreground/90">{lead.company}</p>
      ) : null}
      <p
        className={cn(
          "truncate text-muted-foreground",
          lead.company && "text-xs"
        )}
      >
        {lead.message ?? (lead.company ? "No message" : "—")}
      </p>
    </td>
    <td
      className={cn(
        cellClassName,
        columns.phone,
        "whitespace-nowrap text-foreground/80"
      )}
    >
      {lead.phone ?? "—"}
    </td>
    <td className={cn(cellClassName, columns.status)}>
      <LeadState status={lead.status} waitingSince={lead.updated_at} />
      <StatusDetail lead={lead} scope={scope} />
    </td>
    <td className={cn(cellClassName, columns.added, "relative")}>
      <RelativeTime
        date={lead.created_at}
        // Makes room for the buttons
        className="inline-block min-w-26 text-muted-foreground transition-opacity duration-150 pointer-fine:group-focus-within:opacity-0 pointer-fine:group-hover:opacity-0"
      />
      <LeadRowActions
        lead={{
          id: lead.id,
          name: lead.name,
          email: lead.email,
          phone: lead.phone,
          status: lead.status
        }}
        className="absolute inset-y-0 right-3 hidden items-center justify-end opacity-0 transition-opacity duration-150 group-focus-within:opacity-100 group-hover:opacity-100 pointer-fine:flex"
      />
    </td>
  </LeadPanelRow>
)

type LeadsTableProps = {
  scope: Scope
  leads: LeadListItem[]
  // Changes with every new result, so the rows fade in again
  resultKey: string
  statusCounts: Record<LeadStatusFilter, number>
  showStatusGroups: boolean
  hasFilters: boolean
  // Instead of "No leads match your filters", when that says too little
  emptyState?: React.ReactNode
  // Opened right away, from a link such as /admin/leads?lead=…
  openLeadId?: string
}

const LeadsTableContent = ({
  scope,
  leads,
  resultKey,
  statusCounts,
  showStatusGroups,
  hasFilters,
  emptyState
}: Omit<LeadsTableProps, "openLeadId">) => {
  if (leads.length === 0) {
    if (emptyState) return emptyState

    return hasFilters ? (
      <EmptyState
        icon={SearchX}
        title="No leads match your filters"
        description="Try another search or status."
      >
        <ClearFiltersButton />
      </EmptyState>
    ) : (
      <EmptyState
        icon={Inbox}
        title="No leads yet"
        description="New leads will appear here as soon as they're captured."
      />
    )
  }

  const groupCounts: Record<StatusGroup, number> = {
    new: statusCounts.new,
    "email-send": statusCounts["email-send"],
    other: statusCounts.all - statusCounts.new - statusCounts["email-send"]
  }

  return (
    <table className="w-full text-sm">
      <caption className="sr-only">Leads, with new leads first</caption>
      <LeadsTableHead />
      <tbody key={resultKey}>
        {leads.map((lead, index) => {
          const group = statusGroupOf(lead.status)
          const startsGroup =
            showStatusGroups &&
            (index === 0 || statusGroupOf(leads[index - 1].status) !== group)

          return (
            <Fragment key={lead.id}>
              {startsGroup ? (
                <StatusGroupRow
                  label={groupLabels[group]}
                  count={groupCounts[group]}
                />
              ) : null}
              <LeadRow lead={lead} index={index} scope={scope} />
            </Fragment>
          )
        })}
      </tbody>
    </table>
  )
}

const LeadsTable = ({ openLeadId, ...props }: LeadsTableProps) => (
  <LeadPanelProvider leads={props.leads} initialLeadId={openLeadId}>
    <LeadsTableContent {...props} />
  </LeadPanelProvider>
)

export const LeadsTableSkeleton = () => (
  <table className="w-full text-sm">
    <LeadsTableHead />
    <tbody>
      {Array.from({ length: 12 }, (_, index) => (
        <tr key={index} className="border-b last:border-b-0">
          <td className={leadCellClassName}>
            <div className="flex items-center gap-3">
              <Skeleton className="size-9 shrink-0 rounded-full" />
              <div className="min-w-0 flex-1">
                <div className="flex h-5 items-center">
                  <Skeleton className="h-3.5 w-36 max-w-full" />
                </div>
                <div className="flex h-4 items-center">
                  <Skeleton className="h-3 w-48 max-w-full" />
                </div>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1 @2xl:hidden">
                <Skeleton className="h-5.5 w-16 rounded-full" />
                <div className="flex h-4 items-center">
                  <Skeleton className="h-3 w-20" />
                </div>
              </div>
            </div>
          </td>
          <td className={aboutCellClassName}>
            <Skeleton className="h-3.5 w-3/4" />
          </td>
          <td className={cn(cellClassName, columns.phone)}>
            <Skeleton className="h-3.5 w-28" />
          </td>
          <td className={cn(cellClassName, columns.status)}>
            <Skeleton className="h-3.5 w-28" />
          </td>
          <td className={cn(cellClassName, columns.added)}>
            <Skeleton className="ml-auto h-3.5 w-24" />
          </td>
        </tr>
      ))}
    </tbody>
  </table>
)

export default LeadsTable
