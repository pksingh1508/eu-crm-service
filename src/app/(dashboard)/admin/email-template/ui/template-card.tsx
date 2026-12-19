"use client"

import { Eye, Pencil, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import ConfirmDialog from "@/components/ui/confirm-dialog"
import { formatUtcDateTime } from "@/lib/dates"
import type { EmailTemplateSummary } from "@/server/email-templates/actions"

type TemplateCardProps = {
  template: EmailTemplateSummary
  index: number
  onEdit: () => void
  onPreview: () => void
  onDelete: () => Promise<{ success: boolean; error?: string }>
}

// A template in the gallery, with a small picture of the email on top
const TemplateCard = ({
  template,
  index,
  onEdit,
  onPreview,
  onDelete
}: TemplateCardProps) => {
  const { templateName, subject, bodyHtml, updatedAt } = template

  return (
    <li
      className="group relative flex flex-col overflow-hidden rounded-xl border bg-card shadow-xs transition-[border-color,box-shadow] duration-300 hover:border-foreground/20 hover:shadow-md motion-safe:animate-fade-in-up"
      // The first cards fade in one after another
      style={{ animationDelay: `${Math.min(index, 10) * 50}ms` }}
    >
      {/* Only a picture: "inert" keeps its links out of reach */}
      <div
        inert
        className="relative h-44 overflow-hidden border-b bg-muted/50 px-6 pt-6"
      >
        <div className="h-full overflow-hidden rounded-t-lg border border-b-0 border-neutral-200 bg-white shadow-sm transition-transform duration-500 ease-out-expo motion-safe:group-hover:-translate-y-1">
          {/* Wider and scaled down, so it looks like a full email */}
          <div className="ql-snow w-[150%] origin-top-left scale-[0.6667]">
            <div
              className="ql-editor email-preview"
              dangerouslySetInnerHTML={{ __html: bodyHtml }}
            />
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h2 className="text-sm font-semibold">
          <button
            type="button"
            onClick={onEdit}
            // Covers the whole card, below the other buttons
            className="block max-w-full truncate rounded-sm text-left outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-ring"
          >
            {templateName}
          </button>
        </h2>
        <p className="mt-0.5 truncate text-sm text-muted-foreground">
          {subject}
        </p>
        <div className="mt-auto flex items-center justify-between gap-2 pt-4">
          <p className="truncate text-xs text-muted-foreground">
            Updated {formatUtcDateTime(updatedAt)}
          </p>
          <div className="relative z-10 -mr-2 flex shrink-0 items-center gap-0.5">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-8 text-muted-foreground hover:text-foreground"
              onClick={onPreview}
              aria-label={`Preview ${templateName}`}
              title="Preview"
            >
              <Eye />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-8 text-muted-foreground hover:text-foreground"
              onClick={onEdit}
              aria-label={`Edit ${templateName}`}
              title="Edit"
            >
              <Pencil />
            </Button>
            <ConfirmDialog
              title="Delete this template?"
              description={
                <>
                  Your team can no longer use{" "}
                  <span className="break-words font-medium text-foreground">
                    {templateName}
                  </span>
                  . It can&apos;t be undone.
                </>
              }
              confirmLabel="Delete template"
              successMessage="Template deleted"
              onConfirm={onDelete}
            >
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-8 text-muted-foreground hover:bg-destructive/10 hover:text-destructive focus-visible:ring-destructive"
                aria-label={`Delete ${templateName}`}
                title="Delete"
              >
                <Trash2 />
              </Button>
            </ConfirmDialog>
          </div>
        </div>
      </div>
    </li>
  )
}

export default TemplateCard
