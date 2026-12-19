"use client"

import { useSyncExternalStore } from "react"
import { flushSync } from "react-dom"
import { Monitor, Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"

import { cn } from "@/lib/utils"

const OPTIONS = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "Auto", icon: Monitor }
] as const

const subscribe = () => () => {}

const ThemeSwitch = ({ className }: { className?: string }) => {
  const { theme, setTheme } = useTheme()
  // The saved theme is only known in the browser, so nothing is marked as
  // selected in the server's HTML
  const isMounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  )
  const activeIndex = isMounted
    ? OPTIONS.findIndex((option) => option.value === theme)
    : -1

  const changeTheme = (value: string) => {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches

    if (!document.startViewTransition || reducedMotion) {
      setTheme(value)
      return
    }

    // Cross-fades the whole page between the two themes
    document.startViewTransition(() => flushSync(() => setTheme(value)))
  }

  return (
    <div
      role="group"
      aria-label="Theme"
      className={cn(
        "relative grid grid-cols-3 rounded-lg bg-foreground/[0.05] p-1",
        className
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "absolute inset-y-1 left-1 w-[calc((100%-0.5rem)/3)] rounded-md border bg-card shadow-xs transition-[translate,opacity] duration-300 ease-out-expo motion-reduce:transition-none",
          activeIndex < 0 && "opacity-0"
        )}
        style={{ translate: `${Math.max(activeIndex, 0) * 100}% 0` }}
      />
      {OPTIONS.map(({ value, label, icon: Icon }, index) => (
        <button
          key={value}
          type="button"
          title={value === "system" ? "Match this device" : undefined}
          aria-pressed={index === activeIndex}
          onClick={() => changeTheme(value)}
          className={cn(
            "relative flex h-7 items-center justify-center gap-1.5 rounded-md text-xs font-medium outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-ring",
            index === activeIndex
              ? "text-foreground"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <Icon aria-hidden="true" className="size-3.5" />
          {label}
        </button>
      ))}
    </div>
  )
}

export default ThemeSwitch
