import { useEffect, useState } from "react"
import { keepPreviousData, useQuery } from "@tanstack/react-query"

export interface PageParams {
  limit: number
  offset: number
}

export interface PagedResult<T> {
  rows: T[]
  total: number
}

interface UsePagedQueryOptions<F, R> {
  key: string
  filters: F
  pageSize: number
  fetchPage: (params: F & PageParams) => Promise<R>
}

// Server-paged table state: page resets to 1 when filters change, the previous page stays
// on screen while the next loads or after a failed load, and visited pages come back from the cache.
export function usePagedQuery<F, T, R extends PagedResult<T>>({ key, filters, pageSize, fetchPage }: UsePagedQueryOptions<F, R>) {
  const filtersKey = JSON.stringify(filters)
  const [state, setState] = useState({ page: 1, filtersKey })

  // Reset stored state, not just the derived page, so undoing a filter doesn't restore the old page.
  if (state.filtersKey !== filtersKey) setState({ page: 1, filtersKey })
  const page = state.filtersKey === filtersKey ? state.page : 1
  const setPage = (next: number) => setState({ page: next, filtersKey })

  const query = useQuery({
    queryKey: [key, filters, page],
    queryFn: () => fetchPage({ ...filters, limit: pageSize, offset: (page - 1) * pageSize }),
    placeholderData: keepPreviousData,
    // Cached pages render instantly but always refetch, so other screens' changes show up.
    staleTime: 0,
  })

  const { data: fresh, isPlaceholderData } = query
  const [lastGood, setLastGood] = useState<R>()

  useEffect(() => {
    if (fresh) setLastGood(fresh)
  }, [fresh])

  // A mutation can empty the last page; move to the new last page instead of showing "No results".
  useEffect(() => {
    if (!fresh || isPlaceholderData || fresh.rows.length > 0 || fresh.total === 0) return
    setState({ page: Math.max(1, Math.ceil(fresh.total / pageSize)), filtersKey })
  }, [fresh, isPlaceholderData, pageSize, filtersKey])

  return { ...query, data: fresh ?? lastGood, page, setPage }
}
