import { Building2, Mail, Phone, type LucideIcon } from "lucide-react"

import CopyButton from "@/components/ui/copy-button"
import LeadCard from "./lead-card"

const ContactRow = ({
  icon: Icon,
  label,
  value,
  href,
  isCopyable = false
}: {
  icon: LucideIcon
  label: string
  value: string | null
  href?: string
  isCopyable?: boolean
}) => (
  <div className="flex items-center gap-3">
    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand/20 text-brand-ink dark:bg-brand/10">
      <Icon aria-hidden="true" className="size-4" />
    </span>
    <div className="min-w-0 flex-1">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="text-sm font-medium break-words">
        {!value ? (
          <span className="font-normal text-muted-foreground">Not given</span>
        ) : href ? (
          <a
            href={href}
            className="rounded-sm underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
          >
            {value}
          </a>
        ) : (
          value
        )}
      </dd>
    </div>
    {value && isCopyable ? (
      <CopyButton value={value} label={`Copy ${label.toLowerCase()}`} />
    ) : null}
  </div>
)

type LeadContactProps = {
  email: string | null
  phone: string | null
  company: string | null
}

const LeadContact = ({ email, phone, company }: LeadContactProps) => (
  <LeadCard title="Contact">
    <dl className="space-y-4">
      {/* Not a mailto: link, as emails sent outside the CRM aren't recorded */}
      <ContactRow icon={Mail} label="Email" value={email} isCopyable />
      <ContactRow
        icon={Phone}
        label="Phone"
        value={phone}
        href={phone ? `tel:${phone.replace(/[^\d+]/g, "")}` : undefined}
        isCopyable
      />
      {company ? (
        <ContactRow icon={Building2} label="Company" value={company} />
      ) : null}
    </dl>
  </LeadCard>
)

export default LeadContact
