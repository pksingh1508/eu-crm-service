import { NextResponse } from "next/server"

import { apiError, privateHeaders, requireMember } from "@/server/auth/api"
import { countNewLeads } from "@/server/leads/queries"

// How many leads wait for a first email, for the sidebar
export const GET = async () => {
  const member = await requireMember()
  if (member.denied) return member.denied

  const { count, error } = await countNewLeads()

  if (error) {
    console.error("[new-leads-count] failed to load", error)
    return apiError("Unable to count the new leads.", 500)
  }

  return NextResponse.json({ count: count ?? 0 }, { headers: privateHeaders })
}
