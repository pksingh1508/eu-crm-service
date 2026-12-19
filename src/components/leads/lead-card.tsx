import { cn } from "@/lib/utils"

type LeadCardProps = {
  title: string
  children: React.ReactNode
  className?: string
}

const LeadCard = ({ title, children, className }: LeadCardProps) => (
  <section
    className={cn(
      "overflow-hidden rounded-xl border bg-card text-card-foreground shadow-xs motion-safe:animate-fade-in-up",
      className
    )}
  >
    <h2 className="border-b px-5 py-3.5 text-sm font-semibold tracking-tight">
      {title}
    </h2>
    <div className="px-5 py-4">{children}</div>
  </section>
)

export default LeadCard
