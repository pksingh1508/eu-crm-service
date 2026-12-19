"use client"

import { useEffect, useState } from "react"

import type { LeadEvent } from "@/components/leads/lead-timeline"
import type { LeadDetails } from "@/server/leads/details"

type Result =
  | { status: "loading" }
  | { status: "loaded"; lead: LeadDetails; events: LeadEvent[] }
  | { status: "missing" }
  | { status: "failed" }

// Loads a lead's message and history when it's opened
export const useLeadDetails = (leadId: string | null) => {
  const [attempt, setAttempt] = useState(0)
  const [loaded, setLoaded] = useState<{ key: string; result: Result }>()
  const key = `${leadId}:${attempt}`

  useEffect(() => {
    if (!leadId) return
    // Stops the request when another lead is opened before it's done
    const controller = new AbortController()

    const load = async (): Promise<Result> => {
      const response = await fetch(
        `/api/admin/leads/${encodeURIComponent(leadId)}`,
        { signal: controller.signal }
      )

      if (response.status === 404) return { status: "missing" }
      if (!response.ok) return { status: "failed" }
      return { status: "loaded", ...(await response.json()) }
    }

    load()
      .catch((): Result => ({ status: "failed" }))
      .then((result) => {
        if (!controller.signal.aborted) setLoaded({ key, result })
      })

    return () => controller.abort()
  }, [leadId, key])

  // A result for another lead is never shown
  const result: Result =
    loaded?.key === key ? loaded.result : { status: "loading" }

  return { result, retry: () => setAttempt((previous) => previous + 1) }
}
