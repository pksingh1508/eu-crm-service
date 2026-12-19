import { sendOtpEmail } from "@/lib/email/send-otp"
import { generateOtp, getOtpExpiry, hashOtp, isSameHash } from "@/lib/otp"
import { getSupabaseAdminClient } from "@/lib/supabase/admin"

export const MAX_OTP_ATTEMPTS = 5

// Every guess is saved as a row of its own next to the code, with this in
// place of the hash
const ATTEMPT_MARKER = "attempt"

type DispatchOtpParams = {
  userId: string
  email: string
}

export const dispatchOtpForUser = async ({
  userId,
  email
}: DispatchOtpParams) => {
  const supabaseAdmin = getSupabaseAdminClient()

  const otp = generateOtp()
  const hashedOtp = hashOtp(otp, userId)
  const expiresAt = getOtpExpiry()

  // Also removes the guesses made for the previous code
  await supabaseAdmin.from("otp_requests").delete().eq("user_id", userId)

  const { error: insertError } = await supabaseAdmin.from("otp_requests").insert({
    user_id: userId,
    otp_code_hash: hashedOtp,
    expires_at: expiresAt,
    consumed: false
  })

  if (insertError) {
    throw insertError
  }

  await sendOtpEmail({ otp, userEmail: email })
}

// Checks a code and uses it up. Returns what to tell the user if it's refused.
export const verifyOtpForUser = async (
  userId: string,
  otp: string
): Promise<{ error?: string }> => {
  const supabaseAdmin = getSupabaseAdminClient()

  const { data: otpEntry, error: fetchError } = await supabaseAdmin
    .from("otp_requests")
    .select("id, otp_code_hash, expires_at")
    .eq("user_id", userId)
    .eq("consumed", false)
    .neq("otp_code_hash", ATTEMPT_MARKER)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle()

  if (fetchError) {
    console.error("[verify-otp] fetch error", fetchError)
    return { error: "Unable to check the passcode. Please try again." }
  }

  if (!otpEntry) {
    return { error: "This passcode is no longer valid. Please sign in again." }
  }

  if (new Date(otpEntry.expires_at).getTime() < Date.now()) {
    return { error: "The passcode has expired. Please sign in again." }
  }

  // Saved before it's checked, then counted: guesses sent at the same moment
  // all see each other, so they can't slip past the limit together
  const { error: attemptError } = await supabaseAdmin
    .from("otp_requests")
    .insert({
      user_id: userId,
      otp_code_hash: ATTEMPT_MARKER,
      expires_at: otpEntry.expires_at,
      consumed: false
    })

  const { count: attempts, error: countError } = await supabaseAdmin
    .from("otp_requests")
    .select("id", { head: true, count: "exact" })
    .eq("user_id", userId)
    .eq("otp_code_hash", ATTEMPT_MARKER)

  if (attemptError || countError || attempts === null) {
    console.error("[verify-otp] attempt error", attemptError ?? countError)
    return { error: "Unable to check the passcode. Please try again." }
  }

  const tooManyAttempts = "Too many wrong passcodes. Please sign in again."

  if (attempts > MAX_OTP_ATTEMPTS) {
    return { error: tooManyAttempts }
  }

  if (!isSameHash(hashOtp(otp, userId), otpEntry.otp_code_hash)) {
    const left = MAX_OTP_ATTEMPTS - attempts

    return {
      error:
        left > 0
          ? `Incorrect passcode. ${left} ${left === 1 ? "try" : "tries"} left.`
          : tooManyAttempts
    }
  }

  // Only matches while it's unused, so a code can't be used twice
  const { data: consumed, error: consumeError } = await supabaseAdmin
    .from("otp_requests")
    .update({ consumed: true })
    .eq("id", otpEntry.id)
    .eq("consumed", false)
    .select("id")

  if (consumeError || consumed.length === 0) {
    console.error("[verify-otp] consume error", consumeError)
    return { error: "Unable to finalize sign-in. Please try again." }
  }

  return {}
}
