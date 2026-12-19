import { cookies } from "next/headers"
import { redirect } from "next/navigation"

import AuthHeader from "@/components/auth/auth-header"
import { LOGIN_SESSION_COOKIE, readLoginSession } from "@/lib/login-session"

import OtpForm from "./ui/otp-form"

const readPendingEmail = (pendingSession: string) => {
  try {
    const { email } = JSON.parse(pendingSession)
    return typeof email === "string" ? email : null
  } catch {
    return null
  }
}

export default async function OtpPage() {
  const cookieStore = await cookies()
  const pendingSession = cookieStore.get("pending_session")?.value

  if (!pendingSession) {
    // Verifying the passcode removes the pending session and re-renders this
    // page, so someone without one may have just signed in successfully
    const loginSession = readLoginSession(
      cookieStore.get(LOGIN_SESSION_COOKIE)?.value
    )
    redirect(loginSession ? "/" : "/login")
  }

  const email = readPendingEmail(pendingSession)

  return (
    <>
      <AuthHeader title="Check your email">
        We sent a 6-digit passcode to{" "}
        <span className="font-medium break-words text-white">
          {email ?? "your email"}
        </span>
        . It expires in 5 minutes.
      </AuthHeader>
      <OtpForm />
    </>
  )
}
