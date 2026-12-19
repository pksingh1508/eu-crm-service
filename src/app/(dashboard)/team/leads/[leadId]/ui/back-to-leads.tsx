import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import { Button } from "@/components/ui/button"

const BackToLeads = ({ href = "/team/leads" }: { href?: string }) => (
  <Button
    asChild
    variant="ghost"
    size="sm"
    className="group -ml-3 text-muted-foreground hover:text-foreground"
  >
    <Link href={href}>
      <ArrowLeft className="transition-transform duration-200 group-hover:-translate-x-0.5" />
      Back to leads
    </Link>
  </Button>
)

export default BackToLeads
