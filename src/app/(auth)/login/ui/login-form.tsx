'use client'

import { useActionState, useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { ArrowRight, CircleAlert, Eye, EyeOff, LoaderCircle } from "lucide-react"

import { cn } from "@/lib/utils"

import { loginAction } from "../actions"

const initialState = {
  success: false,
  error: undefined as string | undefined
}

const inputClassName =
  "auth-input h-12 w-full rounded-xl border border-white/12 bg-white/[0.06] px-4 text-base text-white outline-none backdrop-blur-md transition-[border-color,background-color,box-shadow] duration-300 placeholder:text-white/40 hover:border-white/25 focus:border-[#facc05]/70 focus:bg-white/[0.08] focus:ring-4 focus:ring-[#facc05]/15 sm:text-sm"

const LoginForm = () => {
  const router = useRouter()
  const [state, formAction, isPending] = useActionState(
    loginAction,
    initialState
  )
  // Controlled, because React resets uncontrolled fields after a form action
  // and a wrong password shouldn't cost people their email
  const [email, setEmail] = useState("")
  const [isPasswordVisible, setIsPasswordVisible] = useState(false)

  useEffect(() => {
    if (state.success) {
      router.push("/otp")
    }
  }, [state.success, router])

  // Stays busy after success too, until the passcode page has loaded
  const isBusy = isPending || state.success
  const error = isBusy ? undefined : state.error
  const PasswordIcon = isPasswordVisible ? EyeOff : Eye

  return (
    <form action={formAction} className="mt-9">
      <div
        role="alert"
        className={cn(
          "grid transition-[grid-template-rows,opacity] duration-500 ease-out-expo motion-reduce:transition-none",
          error ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        )}
      >
        <div className="overflow-hidden">
          {/* Reads the last error while collapsing, so the text doesn't vanish first */}
          {state.error ? (
            <p
              aria-hidden={!error}
              className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-400/25 bg-red-950/70 px-4 py-3 text-sm text-red-200"
            >
              <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
              {state.error}
            </p>
          ) : null}
        </div>
      </div>

      <div className="space-y-5">
        <div className="grid animate-rise gap-2 [animation-delay:200ms] motion-reduce:animate-none">
          <label htmlFor="email" className="text-sm font-medium text-white/80">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@company.com"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className={inputClassName}
          />
        </div>

        <div className="grid animate-rise gap-2 [animation-delay:260ms] motion-reduce:animate-none">
          <label
            htmlFor="password"
            className="text-sm font-medium text-white/80"
          >
            Password
          </label>
          <div className="relative">
            <input
              id="password"
              name="password"
              type={isPasswordVisible ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Enter your password"
              required
              className={cn(inputClassName, "pr-12")}
            />
            <button
              type="button"
              aria-label="Show password"
              aria-pressed={isPasswordVisible}
              onClick={() => setIsPasswordVisible((visible) => !visible)}
              className="absolute inset-y-1 right-1 grid w-10 place-items-center rounded-lg text-white/55 outline-none transition-colors hover:text-white focus-visible:text-white focus-visible:ring-2 focus-visible:ring-[#facc05]/70"
            >
              <PasswordIcon className="size-4" aria-hidden />
            </button>
          </div>
        </div>
      </div>

      <div className="mt-7 animate-rise [animation-delay:320ms] motion-reduce:animate-none">
        <button
          type="submit"
          disabled={isBusy}
          className="group relative flex h-12 w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-[#facc05] text-sm font-semibold text-black outline-none transition-[background-color,box-shadow,scale,opacity] duration-300 hover:bg-[#ffd93b] hover:shadow-[0_8px_40px_-8px_rgba(250,204,5,0.55)] focus-visible:ring-4 focus-visible:ring-[#facc05]/35 active:scale-[0.985] disabled:pointer-events-none disabled:opacity-80"
        >
          {isBusy ? (
            <>
              <LoaderCircle className="size-4 animate-spin" aria-hidden />
              Sending passcode…
            </>
          ) : (
            <>
              Continue
              <ArrowRight
                className="size-4 transition-transform duration-300 ease-out-expo group-hover:translate-x-1"
                aria-hidden
              />
            </>
          )}
        </button>
      </div>

      <p className="mt-6 animate-rise text-center text-xs text-white/60 [animation-delay:380ms] motion-reduce:animate-none">
        We&apos;ll email you a one-time passcode to finish signing in.
      </p>
    </form>
  )
}

export default LoginForm
