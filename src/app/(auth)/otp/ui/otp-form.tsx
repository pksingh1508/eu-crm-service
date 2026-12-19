"use client"

import { useActionState, useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"

import AuthError from "@/components/auth/auth-error"
import AuthSubmitButton from "@/components/auth/auth-submit-button"

import { verifyOtpAction } from "../actions"
import OtpInput, { OTP_LENGTH } from "./otp-input"

const initialState = {
  success: false,
  error: undefined as string | undefined
}

const OtpForm = () => {
  const router = useRouter()
  const formRef = useRef<HTMLFormElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const [state, formAction, isPending] = useActionState(
    verifyOtpAction,
    initialState
  )
  const [code, setCode] = useState("")

  // Stays busy after success too, until the dashboard has loaded
  const isBusy = isPending || state.success

  useEffect(() => {
    if (state.success) {
      router.replace("/")
    } else if (state.error) {
      setCode("")
      inputRef.current?.focus()
    }
  }, [state, router])

  // Typing, pasting or autofilling the last digit submits the form
  useEffect(() => {
    if (code.length === OTP_LENGTH) {
      formRef.current?.requestSubmit()
    }
  }, [code])

  return (
    <form ref={formRef} action={formAction} className="mt-9">
      <AuthError
        message={state.error}
        isVisible={Boolean(state.error) && !isBusy}
      />

      <div className="animate-rise [animation-delay:200ms] motion-reduce:animate-none">
        <label htmlFor="otp" className="sr-only">
          One-time passcode
        </label>
        <OtpInput
          ref={inputRef}
          id="otp"
          name="otp"
          value={code}
          onValueChange={setCode}
          readOnly={isBusy}
        />
      </div>

      <div className="mt-7 animate-rise [animation-delay:260ms] motion-reduce:animate-none">
        <AuthSubmitButton isBusy={isBusy} busyLabel="Verifying…">
          Verify passcode
        </AuthSubmitButton>
      </div>

      <p className="mt-6 animate-rise text-center text-xs text-white/60 [animation-delay:320ms] motion-reduce:animate-none">
        No code at the office? Check the spam folder or{" "}
        <Link
          href="/login"
          className="rounded-sm font-medium text-white underline decoration-white/30 underline-offset-4 outline-none transition-colors hover:decoration-[#facc05] focus-visible:ring-2 focus-visible:ring-[#facc05]/70"
        >
          sign in again
        </Link>
        .
      </p>
    </form>
  )
}

export default OtpForm
