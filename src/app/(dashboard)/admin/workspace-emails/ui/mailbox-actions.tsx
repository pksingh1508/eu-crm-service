"use client"

import { useEffect } from "react"
import { RefreshCw, Trash2 } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import ConfirmDialog from "@/components/ui/confirm-dialog"
import { cn } from "@/lib/utils"
import { deleteWorkspaceEmailAction } from "@/server/workspace-emails/actions"

import { useConnectMailbox } from "./use-connect-mailbox"

type MailboxActionsProps = {
  id: string
  email: string
  displayName: string | null
}

const MailboxActions = ({ id, email, displayName }: MailboxActionsProps) => {
  const { connect, error, isConnecting } = useConnectMailbox()

  useEffect(() => {
    if (error) toast.error(error)
  }, [error])

  const remove = () => {
    const formData = new FormData()
    formData.set("workspaceEmailId", id)
    return deleteWorkspaceEmailAction({ success: false }, formData)
  }

  return (
    <div className="-mr-2 flex shrink-0 items-center gap-0.5">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        title="Sign in to Google again"
        aria-label={`Reconnect ${email}`}
        disabled={isConnecting}
        onClick={() => connect(email, displayName || email)}
        className="text-muted-foreground hover:text-foreground"
      >
        <RefreshCw className={cn(isConnecting && "animate-spin")} />
      </Button>
      <ConfirmDialog
        title="Remove this mailbox?"
        description={
          <>
            The CRM can no longer send from{" "}
            <span className="break-all font-medium text-foreground">
              {email}
            </span>
            . Emails already sent stay in your history.
          </>
        }
        confirmLabel="Remove mailbox"
        successMessage="Mailbox removed"
        onConfirm={remove}
      >
        <Button
          type="button"
          variant="ghost"
          size="icon"
          title="Remove"
          aria-label={`Remove ${email}`}
          className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive focus-visible:ring-destructive"
        >
          <Trash2 />
        </Button>
      </ConfirmDialog>
    </div>
  )
}

export default MailboxActions
