import { useInfiniteQuery } from "@tanstack/react-query"
import { Button } from "@/components/ui/button"
import { IndividualTable } from "@/components/leaderboard/individual-table"
import { TopPerformers } from "@/components/leaderboard/top-performers"
import { api } from "@/lib/api"
import { PageShell } from "@/components/layout/page-shell";

const PAGE_SIZE = 50

function LoadingRows() {
  return <div role="status" aria-label="Loading leaderboard" className="space-y-3 p-4">
    {Array.from({ length: 5 }, (_, index) => <div key={index} className="h-10 motion-safe:animate-pulse rounded bg-muted" />)}
  </div>
}

export function LeaderboardPage() {
  const leaderboard = useInfiniteQuery({
    queryKey: ["leaderboard"], initialPageParam: 0,
    queryFn: ({ pageParam }) => api.getLeaderboard(pageParam, PAGE_SIZE),
    getNextPageParam: (lastPage, allPages) => lastPage.hasMore ? allPages.length * PAGE_SIZE : undefined,
  })

  const entries = leaderboard.data?.pages.flatMap((page) => page.users) ?? []

  return <PageShell title="Leaderboard" description="Individual all-time rankings">
    {leaderboard.isPending && <LoadingRows />}
    {leaderboard.isError && <div role="alert" className="rounded-lg border border-destructive/40 p-4 text-sm text-destructive">
      <p>Unable to load leaderboard.</p>
      <Button variant="outline" size="sm" className="mt-3" onClick={() => leaderboard.refetch()}>Retry</Button>
    </div>}
    {leaderboard.isSuccess && entries.length === 0 && <p className="rounded-lg border p-8 text-center text-muted-foreground">No leaderboard entries yet.</p>}
    {leaderboard.isSuccess && entries.length > 0 && <>
      <TopPerformers entries={entries} />
      <section className="rounded-xl border bg-card p-4" aria-label="Individual leaderboard">
        <IndividualTable entries={entries} />
        {leaderboard.hasNextPage && <Button className="mt-4 w-full" variant="outline" onClick={() => leaderboard.fetchNextPage()} disabled={leaderboard.isFetchingNextPage}>
          {leaderboard.isFetchingNextPage ? "Loading more..." : "Load more"}
        </Button>}
      </section>
    </>}
  </PageShell>
}
