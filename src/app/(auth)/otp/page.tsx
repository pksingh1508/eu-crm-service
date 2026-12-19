import { cookies } from "next/headers"
import { redirect } from "next/navigation"

import AuthHeader from "@/components/auth/auth-header"
import { LOGIN_SESSION_COOKIE, readLoginSession } from "@/lib/login-session"

import OtpForm from "./ui/otp-form"

export default async function OtpPage() {
  const cookieStore = await cookies()
  const hasPendingSession = cookieStore.has("pending_session")

  if (!hasPendingSession) {
    // Verifying the passcode removes the pending session and re-renders this
    // page, so someone without one may have just signed in successfully
    const loginSession = readLoginSession(
      cookieStore.get(LOGIN_SESSION_COOKIE)?.value
    )
    redirect(loginSession ? "/" : "/login")
  }

  return (
    <>
      <AuthHeader title="Enter the passcode">
        We emailed a 6-digit passcode to the office. Enter it here within 5
        minutes.
      </AuthHeader>
      <OtpForm />
    </>
  )
}
