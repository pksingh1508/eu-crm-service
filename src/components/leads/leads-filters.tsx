import { ArrowDownUp, CalendarDays, UserRound } from "lucide-react"

import FilterSelect from "@/components/list/filter-select"
import { EMAIL_ACTIVITY_RANGES } from "@/lib/email-activity"
import { LEAD_SORTS } from "@/lib/leads"
import { cn } from "@/lib/utils"

const dateOptions = [
  { value: "all", label: "Added any time" },
  ...EMAIL_ACTIVITY_RANGES.filter((range) => range.days).map((range) => ({
    value: range.value,
    label: `Last ${range.label}`
  }))
]

// The second row of the toolbar
const LeadsFilters = ({
  senders
}: {
  // Without these, the list can't be filtered by sender
  senders?: { id: string; name: string }[]
}) => (
  <div
    className={cn(
      "grid w-full grid-cols-2 gap-3 @3xl:flex",
      senders && "@xl:grid-cols-3"
    )}
  >
    <FilterSelect
      param="range"
      label="Filter by date"
      icon={<CalendarDays aria-hidden="true" />}
      options={dateOptions}
      className="@3xl:w-48"
    />
    {senders ? (
      <FilterSelect
        param="sender"
        label="Filter by sender"
        icon={<UserRound aria-hidden="true" />}
        options={[
          { value: "all", label: "Sent by anyone" },
          ...senders.map(({ id, name }) => ({ value: id, label: name }))
        ]}
        className="@3xl:w-52"
      />
    ) : null}
    <FilterSelect
      param="sort"
      label="Sort leads"
      icon={<ArrowDownUp aria-hidden="true" />}
      options={LEAD_SORTS}
      className={cn("@3xl:ml-auto @3xl:w-48", senders && "@max-xl:col-span-2")}
    />
  </div>
)

export default LeadsFilters
