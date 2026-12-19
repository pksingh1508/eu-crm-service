"use client"

import { useEffect, useRef, useState } from "react"

import { cn } from "@/lib/utils"

import { listToolbarClassName } from "./list-toolbar"
import { useUrlState } from "./url-state"

// The card around a list, with its search and filters on top. They stay in view
// while scrolling when there's room. While the next rows load, the current ones
// dim and a thin bar runs along the top of them (only if it takes more than a
// moment).
const ListResults = ({
  label,
  toolbar,
  children
}: {
  label: string
  toolbar?: React.ReactNode
  children: React.ReactNode
}) => {
  const { isPending, resultsRef } = useUrlState()
  const toolbarRef = useRef<HTMLDivElement>(null)
  // The column names stick right below the toolbar (stickyHeadClassName)
  const [toolbarHeight, setToolbarHeight] = useState(0)

  useEffect(() => {
    const element = toolbarRef.current
    if (!element) return

    const observer = new ResizeObserver(() =>
      setToolbarHeight(element.offsetHeight)
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return (
    <section
      ref={resultsRef}
      aria-label={label}
      aria-busy={isPending}
      style={{ "--toolbar-height": `${toolbarHeight}px` } as React.CSSProperties}
      // "clip" rather than "hidden", which would stop the sticky parts
      className="scroll-mt-18 overflow-clip md:scroll-mt-4 rounded-xl border bg-card text-card-foreground shadow-xs"
    >
      {toolbar ? (
        <div
          ref={toolbarRef}
          className={cn(
            listToolbarClassName,
            "bg-card md:@3xl:sticky md:@3xl:top-0 md:@3xl:z-20"
          )}
        >
          {toolbar}
        </div>
      ) : null}
      <div className="relative">
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-x-0 top-0 z-10 h-0.5 overflow-hidden opacity-0 transition-opacity duration-200",
            isPending && "opacity-100 delay-150"
          )}
        >
          <div className="h-full w-1/3 rounded-full bg-brand motion-safe:animate-progress" />
        </div>
        <div
          className={cn(
            "transition-opacity duration-200",
            isPending && "pointer-events-none opacity-50 delay-150"
          )}
        >
          {children}
        </div>
      </div>
    </section>
  )
}

export default ListResults
