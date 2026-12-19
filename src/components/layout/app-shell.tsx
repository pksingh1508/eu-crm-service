import { PropsWithChildren } from "react"

import MobileHeader from "./mobile-header"
import Sidebar from "./sidebar"

const AppShell = ({ children }: PropsWithChildren) => (
  <div className="min-h-dvh bg-canvas">
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r md:block">
      <Sidebar />
    </aside>
    <div className="flex min-h-dvh flex-col md:pl-64">
      <MobileHeader className="sticky top-0 z-30 md:hidden" />
      <main className="flex-1 px-4 py-6 sm:px-6 md:px-8 md:py-10">
        <div className="mx-auto w-full max-w-6xl">{children}</div>
      </main>
    </div>
  </div>
)

export default AppShell
