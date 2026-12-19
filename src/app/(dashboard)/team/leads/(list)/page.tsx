import { redirect } from "next/navigation"

import LeadsFilters from "@/components/leads/leads-filters"
import LeadsTable from "@/components/leads/leads-table"
import StatusFilter from "@/components/leads/status-filter"
import ListPagination from "@/components/list/list-pagination"
import ListResults from "@/components/list/list-results"
import ListSearch from "@/components/list/list-search"
import { UrlStateProvider } from "@/components/list/url-state"
import {
  buildTeamLeadsHref,
  LEADS_DEFAULTS,
  parseLeadsSearchParams,
  TEAM_LEADS_PATH
} from "@/lib/leads"
import { firstValue, type RawSearchParams } from "@/lib/list-params"
import { getSupabaseServerClient } from "@/lib/supabase/server"
import { getTeamLeadsPage } from "@/server/leads/queries"

import TeamLeadsHeader from "./ui/team-leads-header"
import TeamLeadsEmptyState from "./ui/team-leads-empty-state"

const TeamLeadsPage = async ({
  searchParams
}: {
  searchParams: Promise<RawSearchParams>
}) => {
  const rawParams = await searchParams
  const params = parseLeadsSearchParams(rawParams)
  const supabase = await getSupabaseServerClient()
  const {
    data: { user },
    error: userError
  } = await supabase.auth.getUser()

  if (userError) {
    console.error("[team-leads] failed to verify auth user", userError)
  }

  if (!user) {
    redirect("/login")
  }

  // Errors are shown by error.tsx, with a "Try again" button
  const { leads, total, pageCount, statusCounts } = await getTeamLeadsPage(
    params,
    user.email ?? null
  )

  // e.g. an old link to a page past the end, after some leads were emailed
  if (params.page > pageCount) {
    redirect(buildTeamLeadsHref({ ...params, page: pageCount }))
  }

  const hasFilters = params.query !== "" || params.range !== "all"

  return (
    <UrlStateProvider
      pathname={TEAM_LEADS_PATH}
      params={params}
      defaults={LEADS_DEFAULTS}
    >
      <div className="@container space-y-6">
        <TeamLeadsHeader />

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
              <LeadsFilters />
            </>
          }
        >
          <LeadsTable
            scope="own"
            leads={leads}
            resultKey={buildTeamLeadsHref(params)}
            statusCounts={statusCounts}
            showStatusGroups={params.status === "all"}
            hasFilters={hasFilters}
            emptyState={
              hasFilters ? undefined : (
                <TeamLeadsEmptyState status={params.status} />
              )
            }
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

export default TeamLeadsPage
