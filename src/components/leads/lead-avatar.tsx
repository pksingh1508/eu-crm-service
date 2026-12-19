import InitialsAvatar from "@/components/ui/initials-avatar"
import { cn } from "@/lib/utils"

// Gold for leads nobody has emailed yet
const LeadAvatar = ({
  name,
  status
}: {
  name: string
  status: string | null
}) => (
  <InitialsAvatar
    name={name}
    className={cn(
      "size-9",
      status === "new" &&
        "border-transparent bg-brand/20 text-brand-ink dark:bg-brand/15"
    )}
  />
)

export default LeadAvatar
