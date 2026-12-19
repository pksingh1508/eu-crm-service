"use client"

import LoadError from "@/components/ui/load-error"

import EmailTemplatesHeader from "./ui/email-templates-header"

const EmailTemplatesError = (props: {
  error: Error & { digest?: string }
  reset: () => void
}) => (
  <div className="space-y-6">
    <EmailTemplatesHeader />
    <LoadError title="Couldn't load the templates" {...props} />
  </div>
)

export default EmailTemplatesError
