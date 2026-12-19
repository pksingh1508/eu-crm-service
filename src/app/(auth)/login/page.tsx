import type { Viewport } from "next"
import Image from "next/image"

import SilkBackground from "@/components/auth/silk-background"

import LoginForm from "./ui/login-form"

export const viewport: Viewport = {
  themeColor: "#060505"
}

export default function LoginPage() {
  return (
    <main className="relative isolate flex min-h-dvh items-center justify-center overflow-hidden bg-[#060505] px-6 py-12 text-white scheme-dark">
      <SilkBackground className="fixed inset-0 -z-10" />

      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center text-center">
          <Image
            src="/euLogo.jpeg"
            alt="EU"
            width={56}
            height={56}
            priority
            className="size-14 animate-rise rounded-2xl shadow-[0_0_48px_-8px_rgba(250,204,5,0.45)] ring-1 ring-white/15 motion-reduce:animate-none"
          />
          <h1 className="mt-7 animate-rise text-3xl font-semibold tracking-tight [animation-delay:80ms] motion-reduce:animate-none">
            Welcome back
          </h1>
          <p className="mt-2.5 animate-rise text-sm text-white/65 [animation-delay:140ms] motion-reduce:animate-none">
            Sign in with your workspace credentials to continue.
          </p>
        </div>

        <LoginForm />
      </div>
    </main>
  )
}
