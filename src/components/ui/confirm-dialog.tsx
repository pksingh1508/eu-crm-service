"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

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
import FormError from "@/components/ui/form-error"
import { Spinner } from "@/components/ui/spinner"

type ConfirmDialogProps = {
  // The button that opens the dialog
  children: React.ReactNode
  title: string
  description: React.ReactNode
  confirmLabel: string
  successMessage: string
  onConfirm: () => Promise<{ success: boolean; error?: string }>
}

// Asks before doing something that can't be undone
const ConfirmDialog = ({
  children,
  title,
  description,
  confirmLabel,
  successMessage,
  onConfirm
}: ConfirmDialogProps) => {
  const router = useRouter()
  const [isOpen, setIsOpen] = useState(false)
  const [error, setError] = useState<string>()
  const [isPending, startTransition] = useTransition()

  const changeOpen = (open: boolean) => {
    if (isPending) return
    setError(undefined)
    setIsOpen(open)
  }

  const confirm = () => {
    setError(undefined)
    startTransition(async () => {
      try {
        const result = await onConfirm()

        if (!result.success) {
          setError(result.error ?? "Something went wrong. Please try again.")
          return
        }

        toast.success(successMessage)
        setIsOpen(false)
        router.refresh()
      } catch {
        setError("Couldn't reach the server. Please try again.")
      }
    })
  }

  return (
    <Dialog open={isOpen} onOpenChange={changeOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-md rounded-xl max-sm:w-[calc(100%-2rem)]">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <FormError message={error} />
        <DialogFooter className="gap-2 sm:space-x-0">
          <Button
            type="button"
            variant="outline"
            disabled={isPending}
            onClick={() => changeOpen(false)}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            disabled={isPending}
            onClick={confirm}
          >
            {isPending ? <Spinner /> : null}
            {confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default ConfirmDialog
