"use client"

import { useEffect, useState } from "react"

import { LEADS_CHANGED_EVENT } from "@/lib/leads"

// How many leads wait for a first email. Counted again on every page, when the
// tab is opened again and after an email was sent.
export const useNewLeadsCount = (isEnabled: boolean, pathname: string) => {
  const [count, setCount] = useState<number | null>(null)

  useEffect(() => {
    if (!isEnabled) return
    const controller = new AbortController()

    const load = async () => {
      try {
        const response = await fetch("/api/workspace/leads/new-count", {
          signal: controller.signal
        })
        if (response.ok) setCount((await response.json()).count)
      } catch {
        // Only a hint: the last number stays until the next try
      }
    }

    load()
    window.addEventListener("focus", load)
    window.addEventListener(LEADS_CHANGED_EVENT, load)
    return () => {
      controller.abort()
      window.removeEventListener("focus", load)
      window.removeEventListener(LEADS_CHANGED_EVENT, load)
    }
  }, [isEnabled, pathname])

  return isEnabled ? count : null
}
