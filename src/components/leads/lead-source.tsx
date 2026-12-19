import LeadCard from "./lead-card"

// "utm_source" or "pageUrl" -> "Utm source", "Page url"
const toLabel = (key: string) => {
  const words = key
    .replace(/([a-z\d])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .trim()
    .toLowerCase()

  return words.charAt(0).toUpperCase() + words.slice(1)
}

const toText = (value: unknown) =>
  typeof value === "object" ? JSON.stringify(value, null, 2) : String(value)

type LeadSourceProps = {
  source: Record<string, unknown> | null
  className?: string
}

// Whatever the website form sent along, so the fields can be anything
const LeadSource = ({ source, className }: LeadSourceProps) => {
  const entries = Object.entries(source ?? {}).filter(
    ([, value]) => value !== null && value !== undefined && value !== ""
  )

  if (entries.length === 0) {
    return null
  }

  return (
    <LeadCard title="Where they came from" className={className}>
      <dl className="space-y-3 text-sm">
        {entries.map(([key, value]) => (
          <div key={key}>
            <dt className="text-xs text-muted-foreground">{toLabel(key)}</dt>
            <dd className="mt-0.5 [overflow-wrap:anywhere] whitespace-pre-wrap">
              {toText(value)}
            </dd>
          </div>
        ))}
      </dl>
    </LeadCard>
  )
}

export default LeadSource
