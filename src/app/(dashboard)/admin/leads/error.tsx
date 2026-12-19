"use client"

import LoadError from "@/components/ui/load-error"

import LeadsHeader from "./ui/leads-header"

const LeadsError = (props: {
  error: Error & { digest?: string }
  reset: () => void
}) => (
  <div className="space-y-6">
    <LeadsHeader />
    <LoadError title="Couldn't load leads" {...props} />
  </div>
)

export default LeadsError
