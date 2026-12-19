"use client"

import LoadError from "@/components/ui/load-error"

import TeamHeader from "./ui/team-header"

const TeamError = (props: {
  error: Error & { digest?: string }
  reset: () => void
}) => (
  <div className="space-y-6">
    <TeamHeader />
    <LoadError title="Couldn't load the team" {...props} />
  </div>
)

export default TeamError
