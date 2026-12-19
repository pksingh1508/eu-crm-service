import type { LeadEvent } from "@/components/leads/lead-timeline"
import { getSupabaseAdminClient } from "@/lib/supabase/admin"

export type LeadDetails = {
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

// Null when the lead doesn't exist (anymore)
export const getLead = async (leadId: string): Promise<LeadDetails | null> => {
  const { data, error } = await getSupabaseAdminClient()
    .from("leads")
    .select(
      "id, name, email, company, phone, notes, message, status, source, created_at, updated_at"
    )
    .eq("id", leadId)
    .maybeSingle()

  if (error) {
    throw new Error(`Failed to load the lead: ${error.message}`, {
      cause: error
    })
  }

  return data as LeadDetails | null
}

// What happened with a lead, newest first. The viewer is called "you".
export const getLeadEvents = async (
  leadId: string,
  viewerId: string
): Promise<LeadEvent[]> => {
  const supabase = getSupabaseAdminClient()
  const { data, error } = await supabase
    .from("lead_events")
    // Only what the timeline shows; the payload also holds the email's HTML
    .select(
      "id, event_type, created_at, actor_id, subject:payload->>subject, body:payload->>textBody, message:payload->>message, status:payload->>status"
    )
    .eq("lead_id", leadId)
    .order("created_at", { ascending: false })

  if (error) {
    throw new Error(`Failed to load the lead's history: ${error.message}`, {
      cause: error
    })
  }

  const events = (data ?? []) as unknown as LeadEventRow[]
  const actorIds = [
    ...new Set(events.flatMap(({ actor_id }) => (actor_id ? [actor_id] : [])))
  ]
  const names = new Map<string, string>()

  if (actorIds.length > 0) {
    const { data: profiles } = await supabase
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
      actor_id === viewerId
        ? "you"
        : actor_id
        ? names.get(actor_id) ?? null
        : null
  }))
}
