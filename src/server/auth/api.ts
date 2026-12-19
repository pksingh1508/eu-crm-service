import { NextResponse } from "next/server"

import { getSupabaseAdminClient } from "@/lib/supabase/admin"
import { getSupabaseServerClient } from "@/lib/supabase/server"

// Personal details, so browsers and proxies must not keep a copy
export const privateHeaders = { "Cache-Control": "private, no-store" }

export const apiError = (message: string, status: number) =>
  NextResponse.json({ message }, { status, headers: privateHeaders })

type Role = "admin" | "team"

type Access =
  | {
      userId: string
      role: Role
      mailboxId: string | null
      denied?: undefined
    }
  | { denied: NextResponse }

// For API routes of signed-in people: who it is, or the response to send back
// instead
const requireRole = async (
  roles: Role[],
  deniedMessage: string
): Promise<Access> => {
  const supabase = await getSupabaseServerClient()
  const {
    data: { user }
  } = await supabase.auth.getUser()

  if (!user) return { denied: apiError("You need to be signed in.", 401) }

  const { data: profile } = await getSupabaseAdminClient()
    .from("profiles")
    .select("role, workspace_email_id")
    .eq("id", user.id)
    .maybeSingle()

  return profile && roles.includes(profile.role)
    ? {
        userId: user.id,
        role: profile.role,
        mailboxId: profile.workspace_email_id
      }
    : { denied: apiError(deniedMessage, 403) }
}

export const requireAdmin = () =>
  requireRole(["admin"], "Only administrators can see this.")

// Administrators and team members
export const requireMember = () =>
  requireRole(["admin", "team"], "You don't have access to this.")
