"use client"

import { useEffect, useLayoutEffect, useRef, useState } from "react"

import { cn, formatNumber } from "@/lib/utils"

// The layout effect only matters in the browser
const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect

type SegmentedControlProps<T extends string> = {
  label: string
  options: readonly { value: T; label: string; count?: number }[]
  value: T
  onValueChange: (value: T) => void
  className?: string
}

const activeClassName = "bg-background shadow-sm dark:bg-foreground/10"

// A row of buttons where one is selected, e.g. status or date range filters
const SegmentedControl = <T extends string>({
  label,
  options,
  value,
  onValueChange,
  className
}: SegmentedControlProps<T>) => {
  const groupRef = useRef<HTMLDivElement>(null)
  // Where the highlight sits. Unknown until measured in the browser; until
  // then the selected button has the background itself.
  const [box, setBox] = useState<{ left: number; width: number } | null>(null)

  useIsomorphicLayoutEffect(() => {
    const group = groupRef.current
    if (!group) return

    const measure = () => {
      const active = group.querySelector<HTMLElement>("[aria-pressed=true]")
      setBox((previous) => {
        if (!active) return null
        const { offsetLeft: left, offsetWidth: width } = active
        return previous?.left === left && previous.width === width
          ? previous
          : { left, width }
      })
    }

    measure()
    // Button sizes change with the screen, the font and the counts
    const observer = new ResizeObserver(measure)
    group
      .querySelectorAll("button")
      .forEach((button) => observer.observe(button))
    return () => observer.disconnect()
  }, [value])

  return (
    <div
      ref={groupRef}
      role="group"
      aria-label={label}
      className={cn(
        "relative flex w-full shrink-0 gap-1 overflow-x-auto rounded-lg border bg-muted/60 p-1 @3xl:w-auto",
        className
      )}
    >
      {box ? (
        <span
          aria-hidden="true"
          className={cn(
            "absolute inset-y-1 left-0 rounded-md transition-[translate,width] duration-400 ease-out-expo motion-reduce:transition-none",
            activeClassName
          )}
          style={{ translate: `${box.left}px 0`, width: box.width }}
        />
      ) : null}
      {options.map((option) => {
        const isActive = option.value === value

        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={isActive}
            onClick={() => {
              if (!isActive) onValueChange(option.value)
            }}
            className={cn(
              "relative inline-flex h-8 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-md px-2 text-sm font-medium outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring @sm:px-3 @3xl:flex-none",
              isActive
                ? "text-foreground"
                : "text-muted-foreground hover:text-foreground",
              isActive && !box && activeClassName
            )}
          >
            {option.label}
            {option.count !== undefined ? (
              <span
                className={cn(
                  // No room for it on phones
                  "hidden rounded-full px-1.5 @sm:inline text-[11px] leading-[18px] transition-colors duration-200",
                  isActive
                    ? "bg-brand text-brand-foreground"
                    : "bg-foreground/[0.07] text-muted-foreground"
                )}
              >
                {formatNumber(option.count)}
              </span>
            ) : null}
          </button>
        )
      })}
    </div>
  )
}

export default SegmentedControl
