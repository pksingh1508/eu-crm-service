import { redirect } from "next/navigation"

import { AppliedAgain } from "@/components/leads/applied-again"
import LeadCard from "@/components/leads/lead-card"
import LeadContact from "@/components/leads/lead-contact"
import LeadSource from "@/components/leads/lead-source"
import { LeadState } from "@/components/leads/lead-state"
import LeadTimeline from "@/components/leads/lead-timeline"
import InitialsAvatar from "@/components/ui/initials-avatar"
import RelativeTime from "@/components/ui/relative-time"
import { getSupabaseAdminClient } from "@/lib/supabase/admin"
import { getSupabaseServerClient } from "@/lib/supabase/server"
import { getLead, getLeadEvents } from "@/server/leads/details"

import BackToLeads from "./ui/back-to-leads"
import LeadEmailComposer from "./ui/lead-email-composer"
import SendEmailButton from "./ui/send-email-button"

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

  const lead = await getLead(leadId).catch((error) => {
    console.error("[team-lead-detail] load error", error)
    return null
  })

  if (!lead) {
    redirect("/team/leads")
  }

  const supabaseAdmin = getSupabaseAdminClient()
  const [events, { data: profileData }, { data: templatesData }] =
    await Promise.all([
      // The rest of the page is still useful without the history
      getLeadEvents(lead.id, user.id).catch((error) => {
        console.error("[team-lead-detail] failed to load events", error)
        return []
      }),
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
              <LeadState status={lead.status} waitingSince={lead.updated_at} />
              <span>
                Added <RelativeTime date={lead.created_at} />
              </span>
              <AppliedAgain lead={lead} />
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
          <LeadTimeline events={events} lead={lead} />
        </div>
        <LeadSource source={lead.source} className="@4xl:hidden" />
      </div>

      <LeadEmailComposer
        lead={{ id: lead.id, name: lead.name, email: lead.email }}
        workspaceEmailId={workspaceEmailId}
        templates={templates}
      />
    </div>
  )
}

export default LeadDetailPage
