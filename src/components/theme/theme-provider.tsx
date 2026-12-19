"use client"

import { usePathname } from "next/navigation"
import { ThemeProvider as NextThemesProvider } from "next-themes"

const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname()

  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      disableTransitionOnChange
      // The admin pages still use fixed light colors. Remove this (and show the
      // theme switch to admins in the sidebar) once they support dark mode.
      forcedTheme={pathname.startsWith("/admin") ? "light" : undefined}
    >
      {children}
    </NextThemesProvider>
  )
}

export default ThemeProvider
