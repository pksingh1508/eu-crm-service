"use client"

import { Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import ConfirmDialog from "@/components/ui/confirm-dialog"
import { removeTeamMemberAction } from "@/server/team/actions"
import type { TeamMember } from "@/server/team/queries"

const RemoveMemberButton = ({ member }: { member: TeamMember }) => {
  const remove = () => {
    const formData = new FormData()
    formData.set("profileId", member.id)
    formData.set("authUserId", member.id)
    return removeTeamMemberAction({ success: false }, formData)
  }

  return (
    <ConfirmDialog
      title={`Remove ${member.name}?`}
      description="This deletes their account, so they can't sign in anymore. It can't be undone. Emails they sent stay in your history, without their name."
      confirmLabel="Remove member"
      successMessage={`${member.name} was removed`}
      onConfirm={remove}
    >
      <Button
        type="button"
        variant="ghost"
        size="icon"
        title="Remove"
        aria-label={`Remove ${member.name}`}
        className="-mr-2 text-muted-foreground hover:bg-destructive/10 hover:text-destructive focus-visible:ring-destructive"
      >
        <Trash2 />
      </Button>
    </ConfirmDialog>
  )
}

export default RemoveMemberButton
