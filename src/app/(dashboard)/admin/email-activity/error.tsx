"use client"

import LoadError from "@/components/ui/load-error"

import EmailActivityHeader from "./ui/email-activity-header"

const EmailActivityError = (props: {
  error: Error & { digest?: string }
  reset: () => void
}) => (
  <div className="space-y-6">
    <EmailActivityHeader />
    <LoadError title="Couldn't load email activity" {...props} />
  </div>
)

export default EmailActivityError
