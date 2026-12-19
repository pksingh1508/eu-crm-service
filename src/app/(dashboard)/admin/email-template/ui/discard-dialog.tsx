"use client"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog"

type DiscardDialogProps = {
  open: boolean
  onKeep: () => void
  onDiscard: () => void
}

// Asks before unsaved writing is replaced or cleared
const DiscardDialog = ({ open, onKeep, onDiscard }: DiscardDialogProps) => (
  <Dialog
    open={open}
    onOpenChange={(isOpen) => {
      if (!isOpen) onKeep()
    }}
  >
    <DialogContent className="max-w-md rounded-xl max-sm:w-[calc(100%-2rem)]">
      <DialogHeader>
        <DialogTitle>Discard your changes?</DialogTitle>
        <DialogDescription>
          What you wrote isn&apos;t saved yet, and you can&apos;t get it back.
        </DialogDescription>
      </DialogHeader>
      <DialogFooter className="gap-2 sm:space-x-0">
        <Button type="button" variant="outline" onClick={onKeep}>
          Keep writing
        </Button>
        <Button type="button" variant="destructive" onClick={onDiscard}>
          Discard
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
)

export default DiscardDialog
