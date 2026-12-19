import Link from "next/link"
import { CircleAlert, CircleCheck, X } from "lucide-react"

import { cn } from "@/lib/utils"

type ConnectionNoticeProps = {
  message: string
  isError: boolean
}

// How connecting a mailbox went, after coming back from Google
const ConnectionNotice = ({ message, isError }: ConnectionNoticeProps) => {
  const Icon = isError ? CircleAlert : CircleCheck

  return (
    <div
      role={isError ? "alert" : "status"}
      className={cn(
        "flex items-start gap-3 rounded-xl border px-4 py-3 text-sm motion-safe:animate-fade-in-up",
        isError
          ? "border-destructive/30 bg-destructive/5 text-destructive"
          : "border-brand/50 bg-brand/10"
      )}
    >
      <Icon
        aria-hidden="true"
        className={cn("mt-0.5 size-4 shrink-0", !isError && "text-brand-ink")}
      />
      <p className="min-w-0 flex-1 break-words">{message}</p>
      <Link
        href="/admin/workspace-emails"
        replace
        aria-label="Dismiss"
        className="-m-1 rounded-md p-1 opacity-60 outline-none transition-opacity hover:opacity-100 focus-visible:ring-2 focus-visible:ring-ring"
      >
        <X className="size-4" />
      </Link>
    </div>
  )
}

export default ConnectionNotice
