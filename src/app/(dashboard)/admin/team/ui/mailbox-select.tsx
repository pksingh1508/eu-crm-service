"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

import { fieldClassName } from "@/components/ui/field-styles"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select"
import { cn } from "@/lib/utils"
import { updateTeamAssignmentAction } from "@/server/team/actions"
import type { MailboxOption, TeamMember } from "@/server/team/queries"

// What the server action expects for "no mailbox"
const NO_MAILBOX = "unassign"

type MailboxSelectProps = {
  member: TeamMember
  mailboxes: MailboxOption[]
}

// Saves as soon as another mailbox is chosen
const MailboxSelect = ({ member, mailboxes }: MailboxSelectProps) => {
  const router = useRouter()
  // Shown while saving, instead of the saved mailbox
  const [choice, setChoice] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const value = (isPending && choice) || member.mailboxId || NO_MAILBOX

  const save = (mailboxId: string) => {
    const formData = new FormData()
    formData.set("profileId", member.id)
    formData.set("workspaceEmailId", mailboxId)

    setChoice(mailboxId)
    startTransition(async () => {
      try {
        const result = await updateTeamAssignmentAction(
          { success: false },
          formData
        )

        if (!result.success) {
          toast.error(result.error ?? "Couldn't change the mailbox.")
          return
        }

        toast.success(
          mailboxId === NO_MAILBOX
            ? `${member.name} no longer has a mailbox`
            : `Mailbox saved for ${member.name}`
        )
        // Part of the same transition, so the new choice stays on screen until
        // the page has it too
        startTransition(() => router.refresh())
      } catch {
        toast.error("Couldn't reach the server. Please try again.")
      }
    })
  }

  return (
    <Select value={value} onValueChange={save} disabled={isPending}>
      <SelectTrigger
        aria-label={`Mailbox for ${member.name}`}
        className={cn(
          fieldClassName,
          "min-w-0 gap-2 bg-background text-left [&>span]:block [&>span]:truncate [&>svg]:shrink-0",
          value === NO_MAILBOX && "text-muted-foreground"
        )}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={NO_MAILBOX}>No mailbox</SelectItem>
        {mailboxes.map((mailbox) => (
          <SelectItem
            key={mailbox.id}
            value={mailbox.id}
            disabled={!mailbox.isActive}
          >
            {mailbox.label}
            {mailbox.isActive ? null : " · inactive"}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

export default MailboxSelect
