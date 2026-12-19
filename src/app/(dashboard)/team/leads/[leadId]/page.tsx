import { redirect } from "next/navigation"

import LeadStatusBadge from "@/components/leads/lead-status-badge"
import InitialsAvatar from "@/components/ui/initials-avatar"
import RelativeTime from "@/components/ui/relative-time"
import { getSupabaseAdminClient } from "@/lib/supabase/admin"
import { getSupabaseServerClient } from "@/lib/supabase/server"

import BackToLeads from "./ui/back-to-leads"
import EmailComposer from "./ui/email-composer"
import LeadCard from "./ui/lead-card"
import LeadContact from "./ui/lead-contact"
import LeadSource from "./ui/lead-source"
import LeadTimeline, { type LeadEvent } from "./ui/lead-timeline"
import SendEmailButton from "./ui/send-email-button"

type LeadDetails = {
  id: string
  name: string
  email: string | null
  company: string | null
  phone: string | null
  notes: string | null
  message: string | null
  status: string
  source: Record<string, unknown> | null
  created_at: string
  updated_at: string
}

type LeadEventRow = Omit<LeadEvent, "actor"> & { actor_id: string | null }

const getLeadsReturnHref = (returnTo?: string) => {
  if (!returnTo) {
    return "/team/leads"
  }

  try {
    const url = new URL(returnTo, "http://localhost")

    if (url.origin !== "http://localhost" || url.pathname !== "/team/leads") {
      return "/team/leads"
    }

    return `${url.pathname}${url.search}`
  } catch {
    return "/team/leads"
  }
}

const getLeadEvents = async (
  leadId: string,
  userId: string
): Promise<LeadEvent[]> => {
  const supabaseAdmin = getSupabaseAdminClient()
  const { data, error } = await supabaseAdmin
    .from("lead_events")
    // Only what the timeline shows; the payload also holds the email's HTML
    .select(
      "id, event_type, created_at, actor_id, subject:payload->>subject, body:payload->>textBody, message:payload->>message, status:payload->>status"
    )
    .eq("lead_id", leadId)
    .order("created_at", { ascending: false })

  if (error) {
    console.error("[team-lead-detail] failed to load events", error)
  }

  const events = (data ?? []) as unknown as LeadEventRow[]
  const actorIds = [
    ...new Set(events.flatMap(({ actor_id }) => (actor_id ? [actor_id] : [])))
  ]
  const names = new Map<string, string>()

  if (actorIds.length > 0) {
    const { data: profiles } = await supabaseAdmin
      .from("profiles")
      .select("id, full_name, email")
      .in("id", actorIds)

    profiles?.forEach((profile) =>
      names.set(profile.id, profile.full_name || profile.email)
    )
  }

  return events.map(({ actor_id, ...event }) => ({
    ...event,
    actor:
      actor_id === userId ? "you" : actor_id ? names.get(actor_id) ?? null : null
  }))
}

const LeadDetailPage = async ({
  params,
  searchParams
}: {
  params: Promise<{ leadId: string }>
  searchParams: Promise<{ returnTo?: string }>
}) => {
  const { leadId } = await params
  const { returnTo } = await searchParams
  const supabase = await getSupabaseServerClient()
  const {
    data: { user },
    error: userError
  } = await supabase.auth.getUser()

  if (userError) {
    console.error("[team-lead-detail] failed to verify auth user", userError)
  }

  if (!user) {
    redirect("/login")
  }

  const supabaseAdmin = getSupabaseAdminClient()

  const { data: leadData, error: leadError } = await supabaseAdmin
    .from("leads")
    .select(
      "id, name, email, company, phone, notes, message, status, source, created_at, updated_at"
    )
    .eq("id", leadId)
    .maybeSingle()

  if (leadError) {
    console.error("[team-lead-detail] load error", leadError)
    redirect("/team/leads")
  }

  if (!leadData) {
    redirect("/team/leads")
  }

  const lead = leadData as LeadDetails

  const [events, { data: profileData }, { data: templatesData }] =
    await Promise.all([
      getLeadEvents(lead.id, user.id),
      supabaseAdmin
        .from("profiles")
        .select("workspace_email_id")
        .eq("id", user.id)
        .maybeSingle(),
      supabaseAdmin
        .from("email_templates")
        .select("id, template_name, subject, body_html, body_text")
        .order("updated_at", { ascending: false })
    ])
  const workspaceEmailId = profileData?.workspace_email_id ?? null
  const templates =
    templatesData?.map((template) => ({
      id: template.id,
      name: template.template_name,
      subject: template.subject,
      bodyHtml: template.body_html,
      bodyText: template.body_text
    })) ?? []

  const message = lead.message?.trim()
  const notes = lead.notes?.trim()
  const blockedReason = !lead.email
    ? "This lead has no email address."
    : !workspaceEmailId
    ? "You have no mailbox assigned yet. Please ask an administrator."
    : null

  return (
    <div className="@container space-y-4 md:space-y-6">
      <BackToLeads href={getLeadsReturnHref(returnTo)} />

      <header className="relative isolate flex flex-col gap-5 overflow-hidden rounded-xl border bg-card p-5 text-card-foreground shadow-xs motion-safe:animate-fade-in-up @2xl:flex-row @2xl:items-center @2xl:justify-between md:p-6">
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[radial-gradient(45%_160%_at_100%_0%,color-mix(in_oklab,var(--brand)_22%,transparent),transparent)]"
        />
        <div className="flex min-w-0 items-center gap-4">
          <InitialsAvatar
            name={lead.name}
            className="size-14 border-transparent bg-brand text-lg text-brand-foreground"
          />
          <div className="min-w-0 space-y-1.5">
            <h1 className="text-2xl font-semibold tracking-tight break-words sm:text-3xl">
              {lead.name}
            </h1>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
              <LeadStatusBadge status={lead.status} />
              <span>
                Updated <RelativeTime date={lead.updated_at} />
              </span>
            </div>
          </div>
        </div>
        {lead.status !== "email-send" ? (
          <div className="flex shrink-0 flex-col gap-2 @2xl:items-end">
            <SendEmailButton
              leadId={lead.id}
              disabled={Boolean(blockedReason)}
            />
            {blockedReason ? (
              <p className="max-w-64 text-xs text-destructive @2xl:text-right">
                {blockedReason}
              </p>
            ) : null}
          </div>
        ) : null}
      </header>

      <div className="grid items-start gap-4 md:gap-6 @4xl:grid-cols-5">
        {/* On narrow screens the contact details come first */}
        <div className="flex flex-col gap-4 md:gap-6 @4xl:order-2 @4xl:col-span-2">
          <LeadContact
            email={lead.email}
            phone={lead.phone}
            company={lead.company}
          />
          <LeadSource source={lead.source} className="hidden @4xl:block" />
        </div>
        <div className="flex flex-col gap-4 md:gap-6 @4xl:col-span-3">
          {message ? (
            <LeadCard title="Message">
              <p className="text-sm leading-relaxed break-words whitespace-pre-wrap">
                {message}
              </p>
            </LeadCard>
          ) : null}
          {notes ? (
            <LeadCard title="Notes">
              <p className="text-sm leading-relaxed break-words whitespace-pre-wrap">
                {notes}
              </p>
            </LeadCard>
          ) : null}
          <LeadTimeline events={events} createdAt={lead.created_at} />
        </div>
        <LeadSource source={lead.source} className="@4xl:hidden" />
      </div>

      <EmailComposer
        lead={{ id: lead.id, name: lead.name, email: lead.email }}
        workspaceEmailId={workspaceEmailId}
        templates={templates}
      />
    </div>
  )
}

export default LeadDetailPage
