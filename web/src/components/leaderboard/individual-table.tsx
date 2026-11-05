import { Avatar } from "@/components/ui/avatar"
import { RankBadge } from "@/components/leaderboard/rank-badge"
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import type { LeaderboardUser } from "@/types/leaderboard"

export function IndividualTable({ entries }: { entries: LeaderboardUser[] }) {
  return <Table>
    <TableCaption className="sr-only">Individual all-time leaderboard</TableCaption>
    <TableHeader><TableRow>
      <TableHead scope="col">Rank</TableHead><TableHead scope="col">User</TableHead>
      <TableHead scope="col">Barangay</TableHead><TableHead scope="col" className="text-right">Points</TableHead>
    </TableRow></TableHeader>
    <TableBody>{entries.map((entry) => <TableRow key={entry.id}>
      <TableCell><RankBadge rank={entry.rank} /></TableCell>
      <TableCell><div className="flex items-center gap-2 font-medium text-foreground">
        <Avatar src={entry.avatar ?? undefined} alt="" fallback={entry.name.slice(0, 1)} />
        <span>{entry.name}</span>{entry.isSelf && <span className="text-xs text-muted-foreground">(You)</span>}
      </div></TableCell>
      <TableCell className="text-muted-foreground">{entry.barangay || "Not shared"}</TableCell>
      <TableCell className="text-right font-medium text-foreground">{entry.points.toLocaleString()}</TableCell>
    </TableRow>)}</TableBody>
  </Table>
}
