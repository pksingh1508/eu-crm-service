import { formatUtcDateTime } from "@/lib/dates"
import { getLeadStatusLabel, parseAdminLeadsSearchParams } from "@/lib/leads"
import { apiError, privateHeaders, requireAdmin } from "@/server/auth/api"
import { getLeadsForExport } from "@/server/leads/queries"

const PHONE_PATTERN = /^\+?[\d\s()/.-]+$/

// Spreadsheets run text that starts with = + - or @ as a formula, and leads
// type these fields themselves. A leading ' turns it into plain text.
const toCell = (value: string | null) => {
  const text = value ?? ""
  const isFormula = /^[=+\-@\t\r]/.test(text) && !PHONE_PATTERN.test(text)
  return `"${(isFormula ? `'${text}` : text).replace(/"/g, '""')}"`
}

// The leads that match the filters of the Leads page, as a CSV file
export const GET = async (request: Request) => {
  const admin = await requireAdmin()
  if (admin.denied) return admin.denied

  const { searchParams } = new URL(request.url)
  const params = parseAdminLeadsSearchParams(Object.fromEntries(searchParams))

  try {
    const leads = await getLeadsForExport(params)
    const rows = [
      ["Name", "Email", "Phone", "Company", "Message", "Status", "Sent by", "Added"],
      ...leads.map((lead) => [
        lead.name,
        lead.email,
        lead.phone,
        lead.company,
        lead.message,
        getLeadStatusLabel(lead.status),
        lead.send_by,
        formatUtcDateTime(lead.created_at)
      ])
    ]
    const csv = rows.map((row) => row.map(toCell).join(",")).join("\r\n")
    const today = new Date().toISOString().slice(0, 10)

    // The invisible mark at the start makes Excel read Polish letters properly
    return new Response(`\uFEFF${csv}`, {
      headers: {
        ...privateHeaders,
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="leads-${today}.csv"`
      }
    })
  } catch (error) {
    console.error("[leads-export] failed", error)
    return apiError("Unable to export the leads.", 500)
  }
}
