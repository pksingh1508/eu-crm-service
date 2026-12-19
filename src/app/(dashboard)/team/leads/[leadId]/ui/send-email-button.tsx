'use client'

import { Send } from "lucide-react"

import { Button } from "@/components/ui/button"
import { useUiStore } from "@/stores/ui-store"

type SendEmailButtonProps = {
  leadId: string
  disabled?: boolean
}

const SendEmailButton = ({ leadId, disabled = false }: SendEmailButtonProps) => {
  const openEmailComposer = useUiStore((state) => state.openEmailComposer)

  return (
    <Button
      size="lg"
      onClick={() => openEmailComposer(leadId)}
      disabled={disabled}
      className="rounded-lg bg-brand text-brand-foreground hover:bg-brand/85"
    >
      <Send />
      Send email
    </Button>
  )
}

export default SendEmailButton
