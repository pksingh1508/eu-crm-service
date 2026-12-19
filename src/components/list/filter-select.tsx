"use client"

import { fieldClassName } from "@/components/ui/field-styles"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select"
import { cn } from "@/lib/utils"

import { useUrlState } from "./url-state"

type FilterSelectProps = {
  // The URL search param it changes
  param: string
  label: string
  icon: React.ReactNode
  options: readonly { value: string; label: string }[]
  className?: string
}

// A filter or sort order in a list's toolbar
const FilterSelect = ({
  param,
  label,
  icon,
  options,
  className
}: FilterSelectProps) => {
  const { params, navigate } = useUrlState()

  return (
    <Select
      value={String(params[param])}
      onValueChange={(value) => navigate({ [param]: value, page: 1 })}
    >
      <SelectTrigger
        aria-label={label}
        className={cn(fieldClassName, "bg-background", className)}
      >
        {/* A div, as the trigger's own styles target direct <span> children */}
        <div className="flex min-w-0 items-center gap-2 [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-muted-foreground">
          {icon}
          {/* SelectValue ignores class names */}
          <span className="min-w-0 truncate">
            <SelectValue />
          </span>
        </div>
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

export default FilterSelect
