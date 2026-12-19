import { Download } from "lucide-react"

import { Button } from "@/components/ui/button"
import { formatNumber } from "@/lib/utils"

// Downloads the leads that match the current filters
const ExportButton = ({ href, total }: { href: string; total: number }) => (
  <Button
    asChild
    variant="outline"
    size="lg"
    className="rounded-lg bg-card px-4"
  >
    <a
      href={href}
      download
      title={`Download ${formatNumber(total)} leads for Excel or Google Sheets`}
    >
      <Download />
      Export CSV
    </a>
  </Button>
)

export default ExportButton
