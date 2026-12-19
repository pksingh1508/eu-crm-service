"use client"

import { startTransition, useEffect } from "react"
import { useRouter } from "next/navigation"
import { TriangleAlert } from "lucide-react"

import { Button } from "@/components/ui/button"
import EmptyState from "@/components/ui/empty-state"

type LoadErrorProps = {
  title: string
  error: Error & { digest?: string }
  reset: () => void
}

// For error.tsx files: says what didn't load, with a "Try again" button
const LoadError = ({ title, error, reset }: LoadErrorProps) => {
  const router = useRouter()

  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="rounded-xl border bg-card shadow-xs">
      <EmptyState
        icon={TriangleAlert}
        title={title}
        description="Something went wrong. Please try again."
        className="py-20"
      >
        <Button
          variant="outline"
          size="sm"
          onClick={() =>
            // Fetch the page again from the server, then re-render it
            startTransition(() => {
              router.refresh()
              reset()
            })
          }
        >
          Try again
        </Button>
      </EmptyState>
    </div>
  )
}

export default LoadError
