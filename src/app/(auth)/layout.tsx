import type { Viewport } from "next"

import SilkBackground from "@/components/auth/silk-background"

export const viewport: Viewport = {
  themeColor: "#060505"
}

// The silk lives here so it keeps flowing from the login step to the passcode step
export default function AuthLayout({
  children
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <main className="relative isolate flex min-h-dvh items-center justify-center overflow-hidden bg-[#060505] px-6 py-12 text-white scheme-dark">
      <SilkBackground className="fixed inset-0 -z-10" />
      <div className="w-full max-w-sm">{children}</div>
    </main>
  )
}
