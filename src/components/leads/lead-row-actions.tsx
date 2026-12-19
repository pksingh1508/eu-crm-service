"use client"

import { useState } from "react"
import { Mail, Phone } from "lucide-react"

import { Button } from "@/components/ui/button"
import CopyButton from "@/components/ui/copy-button"
import { Spinner } from "@/components/ui/spinner"

import { getPhoneHref, useLeadPanel } from "./lead-panel"

type LeadRowActionsProps = {
  lead: {
    id: string
    name: string
    email: string | null
    phone: string | null
    status: string | null
  }
  className?: string
}

const buttonClassName =
  "size-8 shrink-0 text-muted-foreground hover:text-foreground"

// Shortcuts that appear when a row is pointed at
const LeadRowActions = ({ lead, className }: LeadRowActionsProps) => {
  const { compose } = useLeadPanel()
  const [isOpening, setIsOpening] = useState(false)

  const openComposer = async () => {
    setIsOpening(true)
    await compose({ id: lead.id, name: lead.name, email: lead.email })
    setIsOpening(false)
  }

  return (
    // The row itself opens the lead, which these clicks shouldn't do
    <div onClick={(event) => event.stopPropagation()} className={className}>
      {lead.phone ? (
        <Button asChild variant="ghost" size="icon" className={buttonClassName}>
          <a
            href={getPhoneHref(lead.phone)}
            title="Call"
            aria-label={`Call ${lead.name}`}
          >
            <Phone />
          </a>
        </Button>
      ) : null}
      {lead.email && lead.status === "new" ? (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          title="Send email"
          aria-label={`Email ${lead.name}`}
          disabled={isOpening}
          onClick={openComposer}
          className={buttonClassName}
        >
          {isOpening ? <Spinner /> : <Mail />}
        </Button>
      ) : null}
      {lead.email ? (
        <CopyButton
          value={lead.email}
          label="Copy email address"
          className="size-8"
        />
      ) : null}
    </div>
  )
}

export default LeadRowActions
