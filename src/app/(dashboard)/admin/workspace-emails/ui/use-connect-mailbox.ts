"use client"

import { useState, useTransition } from "react"

import { createWorkspaceEmailAction } from "@/server/workspace-emails/actions"

// Sends the admin to Google to allow the CRM to use a mailbox. Google sends
// them back to this page afterwards.
export const useConnectMailbox = () => {
  const [error, setError] = useState<string>()
  const [isLeaving, setIsLeaving] = useState(false)
  const [isPending, startTransition] = useTransition()

  const connect = (email: string, displayName: string) => {
    const formData = new FormData()
    formData.set("email", email)
    formData.set("displayName", displayName)

    setError(undefined)
    startTransition(async () => {
      try {
        const result = await createWorkspaceEmailAction(
          { success: false },
          formData
        )

        if (!result.authUrl) {
          setError(result.error ?? "Something went wrong. Please try again.")
          return
        }

        // Stays busy until the browser has left for Google
        setIsLeaving(true)
        window.location.assign(result.authUrl)
      } catch {
        setError("Couldn't reach the server. Please try again.")
      }
    })
  }

  return {
    connect,
    error,
    clearError: () => setError(undefined),
    isConnecting: isPending || isLeaving
  }
}
