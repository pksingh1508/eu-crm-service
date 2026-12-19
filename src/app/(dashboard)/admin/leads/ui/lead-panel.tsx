"use client"

import { createContext, useContext, useState } from "react"
import { ChevronDown, ChevronUp, SearchX, TriangleAlert, X } from "lucide-react"

import LeadCard from "@/components/leads/lead-card"
import LeadContact from "@/components/leads/lead-contact"
import LeadSource from "@/components/leads/lead-source"
import LeadStatusBadge from "@/components/leads/lead-status-badge"
import LeadTimeline from "@/components/leads/lead-timeline"
import { Button } from "@/components/ui/button"
import EmptyState from "@/components/ui/empty-state"
import InitialsAvatar from "@/components/ui/initials-avatar"
import RelativeTime from "@/components/ui/relative-time"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle
} from "@/components/ui/sheet"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"
import type { LeadListItem } from "@/server/leads/queries"

import { useLeadDetails } from "./use-lead-details"

const LeadPanelContext = createContext<{
  openLeadId: string | null
  open: (leadId: string) => void
} | null>(null)

const useLeadPanel = () => {
  const context = useContext(LeadPanelContext)

  if (!context) {
    throw new Error("LeadPanelRow must be used within LeadPanelProvider")
  }

  return context
}

// A table row that opens the lead. The button inside it makes it work with a
// keyboard too.
export const LeadPanelRow = ({
  leadId,
  className,
  style,
  children
}: {
  leadId: string
  className?: string
  style?: React.CSSProperties
  children: React.ReactNode
}) => {
  const { openLeadId, open } = useLeadPanel()

  return (
    <tr
      onClick={() => open(leadId)}
      className={cn(
        className,
        "group cursor-pointer",
        openLeadId === leadId && "bg-brand/10 hover:bg-brand/10"
      )}
      style={style}
    >
      {children}
    </tr>
  )
}

const TextCard = ({ title, text }: { title: string; text: string | null }) =>
  text?.trim() ? (
    <LeadCard title={title}>
      <p className="text-sm leading-relaxed break-words whitespace-pre-wrap">
        {text.trim()}
      </p>
    </LeadCard>
  ) : null

const DetailsSkeleton = () => (
  <>
    <p role="status" className="sr-only">
      Loading the lead…
    </p>
    {["Message", "Timeline"].map((title) => (
      <LeadCard key={title} title={title}>
        <div className="space-y-2.5 py-1">
          <Skeleton className="h-3.5 w-11/12" />
          <Skeleton className="h-3.5 w-4/5" />
          <Skeleton className="h-3.5 w-1/2" />
        </div>
      </LeadCard>
    ))}
  </>
)

type LeadPanelContentProps = {
  leadId: string
  // What the list already knows, shown while the rest loads. Missing when the
  // lead was opened with a link and isn't on this page of the list.
  item?: LeadListItem
  onPrevious?: () => void
  onNext?: () => void
}

const LeadPanelContent = ({
  leadId,
  item,
  onPrevious,
  onNext
}: LeadPanelContentProps) => {
  const { result, retry } = useLeadDetails(leadId)
  const details = result.status === "loaded" ? result.lead : null
  const lead = details ?? item

  return (
    <>
      <div className="relative isolate flex items-start gap-4 border-b px-6 py-5">
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[radial-gradient(60%_160%_at_100%_0%,color-mix(in_oklab,var(--brand)_18%,transparent),transparent)]"
        />
        {lead ? (
          <InitialsAvatar
            name={lead.name}
            className="size-11 border-transparent bg-brand text-sm text-brand-foreground"
          />
        ) : null}
        <div className="min-w-0 flex-1 space-y-1.5">
          <SheetTitle className="break-words">{lead?.name ?? "Lead"}</SheetTitle>
          {lead ? (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <LeadStatusBadge status={lead.status} />
              <SheetDescription>
                Added <RelativeTime date={lead.created_at} />
              </SheetDescription>
            </div>
          ) : (
            <SheetDescription>
              {result.status === "loading" ? "Loading…" : "Not available"}
            </SheetDescription>
          )}
        </div>
        <div className="-mr-2 flex shrink-0 items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Previous lead"
            disabled={!onPrevious}
            onClick={onPrevious}
          >
            <ChevronUp />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Next lead"
            disabled={!onNext}
            onClick={onNext}
          >
            <ChevronDown />
          </Button>
          <SheetClose asChild>
            <Button variant="ghost" size="icon" aria-label="Close">
              <X />
            </Button>
          </SheetClose>
        </div>
      </div>

      {/* A new key per lead, so the panel starts at the top again */}
      <div key={leadId} className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
        {result.status === "missing" ? (
          <EmptyState
            icon={SearchX}
            title="This lead no longer exists"
            description="It may have been deleted."
          />
        ) : (
          <>
            {lead ? (
              <LeadContact
                email={lead.email}
                phone={lead.phone}
                company={details?.company ?? null}
              />
            ) : null}
            {result.status === "loading" ? <DetailsSkeleton /> : null}
            {result.status === "failed" ? (
              <EmptyState
                icon={TriangleAlert}
                title="Couldn't load the details"
                description="Something went wrong. Please try again."
              >
                <Button variant="outline" size="sm" onClick={retry}>
                  Try again
                </Button>
              </EmptyState>
            ) : null}
            {result.status === "loaded" ? (
              <>
                <TextCard title="Message" text={result.lead.message} />
                <TextCard title="Notes" text={result.lead.notes} />
                <LeadTimeline
                  events={result.events}
                  createdAt={result.lead.created_at}
                />
                <LeadSource source={result.lead.source} />
              </>
            ) : null}
          </>
        )}
      </div>
    </>
  )
}

type LeadPanelProviderProps = {
  // The leads on this page of the list, in order
  leads: LeadListItem[]
  // Opened right away, from a link such as /admin/leads?lead=…
  initialLeadId?: string
  children: React.ReactNode
}

// The full lead, sliding in from the right when a row is clicked
export const LeadPanelProvider = ({
  leads,
  initialLeadId,
  children
}: LeadPanelProviderProps) => {
  // Kept while the panel slides out, so its content doesn't disappear early
  const [activeId, setActiveId] = useState(initialLeadId ?? null)
  const [isOpen, setIsOpen] = useState(Boolean(initialLeadId))
  const index = leads.findIndex((lead) => lead.id === activeId)

  const open = (leadId: string) => {
    setActiveId(leadId)
    setIsOpen(true)
  }

  const changeOpen = (nextOpen: boolean) => {
    setIsOpen(nextOpen)

    // Closed stays closed after a reload
    const url = new URL(window.location.href)
    if (!nextOpen && url.searchParams.has("lead")) {
      url.searchParams.delete("lead")
      window.history.replaceState(null, "", url)
    }
  }

  return (
    <LeadPanelContext value={{ openLeadId: isOpen ? activeId : null, open }}>
      {children}
      <Sheet open={isOpen} onOpenChange={changeOpen}>
        <SheetContent
          onCloseAutoFocus={(event) => {
            // Back to the row of the last lead shown, for keyboard users
            event.preventDefault()
            document
              .querySelector<HTMLElement>(
                `[data-lead-id="${CSS.escape(activeId ?? "")}"]`
              )
              ?.focus()
          }}
        >
          {activeId ? (
            <LeadPanelContent
              leadId={activeId}
              item={leads[index]}
              onPrevious={
                index > 0 ? () => setActiveId(leads[index - 1].id) : undefined
              }
              onNext={
                index >= 0 && index < leads.length - 1
                  ? () => setActiveId(leads[index + 1].id)
                  : undefined
              }
            />
          ) : null}
        </SheetContent>
      </Sheet>
    </LeadPanelContext>
  )
}
