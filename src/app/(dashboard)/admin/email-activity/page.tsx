import { redirect } from "next/navigation"

import EmailActivityTable from "@/components/email-activity/email-activity-table"
import RangeFilter from "@/components/email-activity/range-filter"
import ListPagination from "@/components/list/list-pagination"
import ListResults from "@/components/list/list-results"
import { listFiltersClassName } from "@/components/list/list-toolbar"
import ListSearch from "@/components/list/list-search"
import { UrlStateProvider } from "@/components/list/url-state"
import {
  buildEmailActivityHref,
  EMAIL_ACTIVITY_DEFAULTS,
  EMAIL_ACTIVITY_PATH,
  parseEmailActivitySearchParams
} from "@/lib/email-activity"
import {
  getEmailActivityPage,
  getEmailActivitySummary
} from "@/server/email-activity/queries"

import EmailActivityHeader from "./ui/email-activity-header"
import { EmailSummary } from "./ui/email-summary"
import SenderFilter from "./ui/sender-filter"

const EmailActivityPage = async ({
  searchParams
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) => {
  const params = parseEmailActivitySearchParams(await searchParams)
  // Errors are shown by error.tsx, with a "Try again" button
  const [{ items, total, pageCount, senders }, summary] = await Promise.all([
    getEmailActivityPage(params),
    getEmailActivitySummary(params.member)
  ])

  // e.g. an old link to a page past the end, after a new search
  if (params.page > pageCount) {
    redirect(buildEmailActivityHref({ ...params, page: pageCount }))
  }

  return (
    <UrlStateProvider
      pathname={EMAIL_ACTIVITY_PATH}
      params={params}
      defaults={EMAIL_ACTIVITY_DEFAULTS}
    >
      <div className="@container space-y-6">
        <EmailActivityHeader />
        <EmailSummary
          summary={summary}
          senderName={
            senders.find((sender) => sender.id === params.member)?.name ?? null
          }
        />

        <ListResults
          label="Sent emails"
          toolbar={
            <>
              <ListSearch
                placeholder="Subject or recipient"
                label="Search emails"
                className="@3xl:max-w-sm"
              />
              <div className={listFiltersClassName}>
                <SenderFilter senders={senders} />
                <RangeFilter />
              </div>
            </>
          }
        >
          <EmailActivityTable
            items={items}
            resultKey={buildEmailActivityHref(params)}
            hasFilters={
              params.query !== "" ||
              params.member !== "all" ||
              params.range !== "all"
            }
          />
          {total > 0 ? (
            <ListPagination total={total} pageCount={pageCount} />
          ) : null}
        </ListResults>
      </div>
    </UrlStateProvider>
  )
}

export default EmailActivityPage
