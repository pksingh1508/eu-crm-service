"use client"

import { createContext, useCallback, useContext, useState } from "react"
import {
  ChevronDown,
  ChevronUp,
  Mail,
  Phone,
  SearchX,
  TriangleAlert,
  X
} from "lucide-react"
import { toast } from "sonner"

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
import { LEADS_CHANGED_EVENT } from "@/lib/leads"
import { cn } from "@/lib/utils"
import type { LeadListItem } from "@/server/leads/queries"

import { AppliedAgain } from "./applied-again"
import EmailComposer, {
  type ComposerLead,
  type ComposerMailbox,
  type ComposerTemplate
} from "./email-composer"
import LeadCard from "./lead-card"
import LeadContact from "./lead-contact"
import LeadSource from "./lead-source"
import { LeadState } from "./lead-state"
import LeadTimeline from "./lead-timeline"
import { useLeadDetails } from "./use-lead-details"

export const getPhoneHref = (phone: string) =>
  `tel:${phone.replace(/[^\d+]/g, "")}`

const LeadPanelContext = createContext<{
  openLeadId: string | null
  open: (leadId: string) => void
  // Opens the email form for a lead
  compose: (lead: ComposerLead) => void
} | null>(null)

export const useLeadPanel = () => {
  const context = useContext(LeadPanelContext)

  if (!context) {
    throw new Error("useLeadPanel must be used within LeadPanelProvider")
  }

  return context
}

// A table row or list item that opens the lead. The button inside it makes it work with a
// keyboard too.
export const LeadPanelRow = ({
  as: Row = "tr",
  leadId,
  className,
  style,
  children
}: {
  as?: "tr" | "li"
  leadId: string
  className?: string
  style?: React.CSSProperties
  children: React.ReactNode
}) => {
  const { openLeadId, open } = useLeadPanel()

  return (
    <Row
      onClick={() => open(leadId)}
      className={cn(
        className,
        "group cursor-pointer",
        openLeadId === leadId && "bg-brand/10 hover:bg-brand/10"
      )}
      style={style}
    >
      {children}
    </Row>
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
  // Changes after an email was sent, to load the lead again
  version: number
}

const LeadPanelContent = ({
  leadId,
  item,
  onPrevious,
  onNext,
  version
}: LeadPanelContentProps) => {
  const { compose } = useLeadPanel()
  const { result, retry } = useLeadDetails(leadId, version)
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
              <LeadState status={lead.status} waitingSince={lead.updated_at} />
              <SheetDescription>
                Added <RelativeTime date={lead.created_at} />
              </SheetDescription>
              <AppliedAgain lead={lead} />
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
              <div className="grid grid-cols-2 gap-3 empty:hidden">
                {lead.phone ? (
                  <Button
                    asChild
                    variant="outline"
                    size="lg"
                    className="rounded-lg px-4 only:col-span-2"
                  >
                    <a href={getPhoneHref(lead.phone)}>
                      <Phone />
                      Call
                    </a>
                  </Button>
                ) : null}
                {/* Leads that were emailed belong to whoever wrote to them */}
                {lead.email && lead.status === "new" ? (
                  <Button
                    size="lg"
                    onClick={() =>
                      compose({
                        id: leadId,
                        name: lead.name,
                        email: lead.email
                      })
                    }
                    className="rounded-lg bg-brand px-4 text-brand-foreground only:col-span-2 hover:bg-brand/85"
                  >
                    <Mail />
                    Send email
                  </Button>
                ) : null}
              </div>
            ) : null}
            {lead ? (
              <LeadContact
                email={lead.email}
                phone={lead.phone}
                company={lead.company}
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
                  lead={result.lead}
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

type EmailOptions = {
  templates: ComposerTemplate[]
  // Only for administrators, who can choose one
  mailboxes?: ComposerMailbox[]
  mailboxId: string | null
  // Why this person can't send emails
  blockedReason: string | null
}

// The person's own mailbox, or the only one an administrator can choose
const getDefaultMailbox = ({ mailboxes, mailboxId }: EmailOptions) =>
  mailboxes
    ? mailboxes.find((mailbox) => mailbox.id === mailboxId)?.id ??
      (mailboxes.length === 1 ? mailboxes[0].id : null)
    : mailboxId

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

  const [version, setVersion] = useState(0)
  const [composeLead, setComposeLead] = useState<ComposerLead | null>(null)
  const [isComposing, setIsComposing] = useState(false)
  const [emailOptions, setEmailOptions] = useState<EmailOptions | null>(null)

  const compose = useCallback(async (lead: ComposerLead) => {
    try {
      // Fetched each time, so new templates and mailboxes are there
      const response = await fetch("/api/workspace/email-options")
      if (!response.ok) throw new Error(`Status ${response.status}`)

      const options: EmailOptions = await response.json()
      if (options.blockedReason) {
        toast.error(options.blockedReason)
        return
      }

      setEmailOptions(options)
      setComposeLead(lead)
      setIsComposing(true)
    } catch (error) {
      console.error("[lead-panel] failed to load email options", error)
      toast.error("Couldn't open the email. Please try again.")
    }
  }, [])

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
    <LeadPanelContext
      value={{ openLeadId: isOpen ? activeId : null, open, compose }}
    >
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
              version={version}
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
      {composeLead && emailOptions ? (
        <EmailComposer
          open={isComposing}
          onClose={() => setIsComposing(false)}
          onSent={() => {
            setVersion((previous) => previous + 1)
            window.dispatchEvent(new Event(LEADS_CHANGED_EVENT))
          }}
          lead={composeLead}
          mailboxId={getDefaultMailbox(emailOptions)}
          mailboxes={emailOptions.mailboxes}
          templates={emailOptions.templates}
        />
      ) : null}
    </LeadPanelContext>
  )
}
