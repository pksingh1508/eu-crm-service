export const PAGE_SIZE = 1000
const PARALLEL_REQUESTS = 6

type Page<Row> = {
  data: Row[] | null
  count: number | null
  error: { message: string } | null
}

// Supabase returns a limited number of rows per request (1,000 by default).
// The first page says how many rows there are and how many fit on a page; the
// others are then fetched a few at a time.
export const fetchAll = async <Row>(
  fetchFrom: (offset: number) => PromiseLike<Page<Row>>
): Promise<{ data: Row[]; error: { message: string } | null }> => {
  const first = await fetchFrom(0)
  const rows = first.data ?? []
  const pageSize = rows.length
  const total = first.count ?? 0

  if (first.error || pageSize === 0) return { data: rows, error: first.error }

  for (
    let start = pageSize;
    start < total;
    start += pageSize * PARALLEL_REQUESTS
  ) {
    const offsets = Array.from(
      { length: PARALLEL_REQUESTS },
      (_, index) => start + index * pageSize
    ).filter((offset) => offset < total)
    const pages = await Promise.all(offsets.map(fetchFrom))

    for (const { data, error } of pages) {
      if (error) return { data: rows, error }
      rows.push(...(data ?? []))
    }
  }

  return { data: rows, error: null }
}
