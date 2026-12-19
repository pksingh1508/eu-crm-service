"use client"

import { useEffect, useState } from "react"
import { Check, Copy } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"

const CopyButton = ({ value, label }: { value: string; label: string }) => {
  const [isCopied, setIsCopied] = useState(false)

  useEffect(() => {
    if (!isCopied) return
    const timeout = setTimeout(() => setIsCopied(false), 1500)
    return () => clearTimeout(timeout)
  }, [isCopied])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      setIsCopied(true)
    } catch {
      toast.error("Couldn't copy. Please select the text instead.")
    }
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      title={label}
      aria-label={isCopied ? "Copied" : label}
      onClick={copy}
      className="shrink-0 text-muted-foreground hover:text-foreground"
    >
      {isCopied ? (
        <Check className="text-brand-ink motion-safe:animate-digit-in" />
      ) : (
        <Copy />
      )}
    </Button>
  )
}

export default CopyButton
