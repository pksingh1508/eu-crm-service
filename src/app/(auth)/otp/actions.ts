'use server'

import { cookies } from "next/headers"
import { z } from "zod"

import {
  createLoginSessionCookie,
  getLoginSessionExpiry
} from "@/lib/login-session"
import { getSupabaseServerClient } from "@/lib/supabase/server"
import { verifyOtpForUser } from "@/server/auth/otp"

type OtpState = {
  success: boolean
  error?: string
}

const otpSchema = z.object({
  otp: z
    .string()
    .length(6, "OTP must be 6 digits")
    .regex(/^\d{6}$/, "OTP must be numeric")
})

export const verifyOtpAction = async (
  _prevState: OtpState,
  formData: FormData
): Promise<OtpState> => {
  const parsed = otpSchema.safeParse({
    otp: formData.get("otp")
  })

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid OTP"
    }
  }

  const cookieStore = await cookies()
  const pendingSessionCookie = cookieStore.get("pending_session")?.value

  if (!pendingSessionCookie) {
    return { success: false, error: "Session expired. Please sign in again." }
  }

  let pendingSession: {
    access_token: string
    refresh_token: string
    user_id: string
    email: string
  }

  try {
    pendingSession = JSON.parse(pendingSessionCookie)
  } catch (error) {
    console.error("[verify-otp] unable to parse pending session", error)
    cookieStore.delete("pending_session")
    return { success: false, error: "Session invalid. Please sign in again." }
  }

  const { error: otpError } = await verifyOtpForUser(
    pendingSession.user_id,
    parsed.data.otp
  )

  if (otpError) {
    return { success: false, error: otpError }
  }

  const loginSessionExpiresAt = getLoginSessionExpiry()
  const supabase = await getSupabaseServerClient(loginSessionExpiresAt)
  const { error: setSessionError } = await supabase.auth.setSession({
    access_token: pendingSession.access_token,
    refresh_token: pendingSession.refresh_token
  })

  if (setSessionError) {
    console.error("[verify-otp] set session error", setSessionError)
    return {
      success: false,
      error: "Unable to finalize sign-in. Please try again."
    }
  }

  cookieStore.delete("pending_session")

  // Keeps the user signed in for the next 7 days, even across browser restarts
  cookieStore.set(
    createLoginSessionCookie({
      userId: pendingSession.user_id,
      expiresAt: loginSessionExpiresAt
    })
  )

  return { success: true }
}
