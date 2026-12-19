import { redirect } from "next/navigation"

import StatusFilter from "@/components/leads/status-filter"
import ListPagination from "@/components/list/list-pagination"
import ListResults from "@/components/list/list-results"
import ListSearch from "@/components/list/list-search"
import { UrlStateProvider } from "@/components/list/url-state"
import {
  buildLeadsHref,
  LEADS_DEFAULTS,
  LEADS_PATH,
  parseLeadsSearchParams
} from "@/lib/leads"
import { firstValue, type RawSearchParams } from "@/lib/list-params"
import { getLeadsPage } from "@/server/leads/queries"

import LeadsHeader from "./ui/leads-header"
import LeadsTable from "./ui/leads-table"

const AdminLeadsPage = async ({
  searchParams
}: {
  searchParams: Promise<RawSearchParams>
}) => {
  const rawParams = await searchParams
  const params = parseLeadsSearchParams(rawParams)
  // Errors are shown by error.tsx, with a "Try again" button
  const { leads, total, pageCount, statusCounts } = await getLeadsPage(params)

  // e.g. an old link to a page past the end, after a new search
  if (params.page > pageCount) {
    redirect(buildLeadsHref({ ...params, page: pageCount }))
  }

  return (
    <UrlStateProvider
      pathname={LEADS_PATH}
      params={params}
      defaults={LEADS_DEFAULTS}
    >
      <div className="@container space-y-6">
        <LeadsHeader />

        <ListResults
          label="Leads"
          toolbar={
            <>
              <ListSearch
                placeholder="Name, email, phone or company"
                label="Search leads"
                className="@3xl:max-w-sm"
              />
              <StatusFilter counts={statusCounts} />
            </>
          }
        >
          <LeadsTable
            leads={leads}
            resultKey={buildLeadsHref(params)}
            statusCounts={statusCounts}
            showStatusGroups={params.status === "all"}
            hasFilters={params.query !== "" || params.status !== "all"}
            openLeadId={firstValue(rawParams.lead)}
          />
          {total > 0 ? (
            <ListPagination total={total} pageCount={pageCount} />
          ) : null}
        </ListResults>
      </div>
    </UrlStateProvider>
  )
}

export default AdminLeadsPage
