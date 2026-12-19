import { Skeleton } from "@/components/ui/skeleton"

import EmailTemplatesHeader from "./ui/email-templates-header"

// Shown right away when opening Email templates, while the templates load
const EmailTemplatesLoading = () => (
  <div className="@container space-y-6">
    <EmailTemplatesHeader>
      <Skeleton className="h-10 w-full rounded-lg sm:w-40" />
    </EmailTemplatesHeader>
    <p role="status" className="sr-only">
      Loading email templates…
    </p>

    <ul className="grid gap-4 @xl:grid-cols-2 md:gap-6 @4xl:grid-cols-3">
      {Array.from({ length: 6 }, (_, index) => (
        <li
          key={index}
          className="overflow-hidden rounded-xl border bg-card shadow-xs"
        >
          <div className="h-44 border-b bg-muted/50 px-6 pt-6">
            <Skeleton className="h-full rounded-b-none" />
          </div>
          <div className="space-y-2.5 p-5">
            <Skeleton className="h-3.5 w-32" />
            <Skeleton className="h-3.5 w-44 max-w-full" />
            <Skeleton className="mt-5 h-3 w-36" />
          </div>
        </li>
      ))}
    </ul>
  </div>
)

export default EmailTemplatesLoading
