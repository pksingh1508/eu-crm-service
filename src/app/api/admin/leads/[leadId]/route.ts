import { NextResponse } from "next/server"
import { z } from "zod"

import { getSupabaseAdminClient } from "@/lib/supabase/admin"
import { getSupabaseServerClient } from "@/lib/supabase/server"
import { getLead, getLeadEvents } from "@/server/leads/details"

// Personal details, so browsers and proxies must not keep a copy
const headers = { "Cache-Control": "private, no-store" }

const errorResponse = (message: string, status: number) =>
  NextResponse.json({ message }, { status, headers })

// One lead with its history, for the panel on the admin Leads page
export const GET = async (
  _request: Request,
  { params }: { params: Promise<{ leadId: string }> }
) => {
  const { leadId } = await params
  const supabase = await getSupabaseServerClient()
  const {
    data: { user }
  } = await supabase.auth.getUser()

  if (!user) {
    return errorResponse("You need to be signed in.", 401)
  }

  const { data: profile } = await getSupabaseAdminClient()
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle()

  if (profile?.role !== "admin") {
    return errorResponse("Only administrators can see this.", 403)
  }

  if (!z.string().uuid().safeParse(leadId).success) {
    return errorResponse("Lead not found.", 404)
  }

  try {
    const [lead, events] = await Promise.all([
      getLead(leadId),
      getLeadEvents(leadId, user.id)
    ])

    return lead
      ? NextResponse.json({ lead, events }, { headers })
      : errorResponse("Lead not found.", 404)
  } catch (error) {
    console.error("[admin-lead] failed to load", error)
    return errorResponse("Unable to load the lead.", 500)
  }
}
