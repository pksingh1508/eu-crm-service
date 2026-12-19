"use client"

import { useState } from "react"
import { ArrowRight, Plus } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from "@/components/ui/dialog"
import { fieldClassName } from "@/components/ui/field-styles"
import FormError from "@/components/ui/form-error"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Spinner } from "@/components/ui/spinner"

import { useConnectMailbox } from "./use-connect-mailbox"

const ConnectMailboxDialog = () => {
  const [isOpen, setIsOpen] = useState(false)
  const { connect, error, clearError, isConnecting } = useConnectMailbox()

  const changeOpen = (open: boolean) => {
    if (isConnecting) return
    clearError()
    setIsOpen(open)
  }

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    connect(
      String(formData.get("email")).trim(),
      String(formData.get("displayName")).trim()
    )
  }

  return (
    <Dialog open={isOpen} onOpenChange={changeOpen}>
      <DialogTrigger asChild>
        <Button className="h-10 rounded-lg bg-brand text-brand-foreground hover:bg-brand/85">
          <Plus />
          Connect mailbox
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md rounded-xl max-sm:w-[calc(100%-2rem)]">
        <DialogHeader className="text-left">
          <DialogTitle>Connect a mailbox</DialogTitle>
          <DialogDescription>
            Google will ask you to sign in to this mailbox and allow the CRM to
            send from it. You come back here afterwards.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} autoComplete="off" className="grid gap-5">
          <div className="grid gap-2">
            <Label htmlFor="mailbox-email">Google Workspace email</Label>
            <Input
              id="mailbox-email"
              name="email"
              type="email"
              required
              placeholder="office@example.com"
              className={fieldClassName}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="mailbox-name">Display name</Label>
            <Input
              id="mailbox-name"
              name="displayName"
              required
              placeholder="EU Careers"
              aria-describedby="mailbox-name-hint"
              className={fieldClassName}
            />
            <p
              id="mailbox-name-hint"
              className="text-xs text-muted-foreground"
            >
              Leads see this as the sender of your emails.
            </p>
          </div>
          <FormError message={error} />
          <DialogFooter className="gap-2 sm:space-x-0">
            <Button
              type="button"
              variant="outline"
              disabled={isConnecting}
              onClick={() => changeOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isConnecting}
              className="bg-brand text-brand-foreground hover:bg-brand/85"
            >
              {isConnecting ? "Opening Google…" : "Continue to Google"}
              {isConnecting ? <Spinner /> : <ArrowRight />}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default ConnectMailboxDialog
