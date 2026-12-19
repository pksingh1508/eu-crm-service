import { NextResponse } from "next/server"
import { z } from "zod"

import { apiError, privateHeaders, requireMember } from "@/server/auth/api"
import { getLead, getLeadEvents } from "@/server/leads/details"

// One lead with its history, for the panel next to the lists
export const GET = async (
  _request: Request,
  { params }: { params: Promise<{ leadId: string }> }
) => {
  const { leadId } = await params
  const member = await requireMember()
  if (member.denied) return member.denied

  if (!z.string().uuid().safeParse(leadId).success) {
    return apiError("Lead not found.", 404)
  }

  try {
    const [lead, events] = await Promise.all([
      getLead(leadId),
      getLeadEvents(leadId, member.userId)
    ])

    return lead
      ? NextResponse.json({ lead, events }, { headers: privateHeaders })
      : apiError("Lead not found.", 404)
  } catch (error) {
    console.error("[lead] failed to load", error)
    return apiError("Unable to load the lead.", 500)
  }
}
