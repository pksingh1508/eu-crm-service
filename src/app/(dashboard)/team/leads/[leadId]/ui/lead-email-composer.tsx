"use client"

import EmailComposer, {
  type ComposerLead,
  type ComposerTemplate
} from "@/components/leads/email-composer"
import { useUiStore } from "@/stores/ui-store"

type LeadEmailComposerProps = {
  lead: ComposerLead
  workspaceEmailId: string | null
  templates: ComposerTemplate[]
}

// Opened by the "Send email" button of the page
const LeadEmailComposer = ({
  lead,
  workspaceEmailId,
  templates
}: LeadEmailComposerProps) => {
  const { isEmailComposerOpen, activeLeadId, closeEmailComposer } =
    useUiStore()

  return (
    <EmailComposer
      open={isEmailComposerOpen && activeLeadId === lead.id}
      onClose={closeEmailComposer}
      lead={lead}
      mailboxId={workspaceEmailId}
      templates={templates}
    />
  )
}

export default LeadEmailComposer
