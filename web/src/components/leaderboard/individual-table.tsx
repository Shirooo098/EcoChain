import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { RankBadge } from "@/components/leaderboard/rank-badge";
import { TrendIndicator } from "@/components/leaderboard/trend-indicator";

import type { IndividualEntry } from "@/types/leaderboard";

interface IndividualTableProps {
  entries: IndividualEntry[];
  query: string;
  onQueryChange: (value: string) => void;
}

export function IndividualTable({ entries, query, onQueryChange }: IndividualTableProps) {
  const filtered = entries.filter((e) => e.name.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-4">
        <Input
          placeholder="Search individuals..."
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          className="max-w-xs"
        />
        <p className="whitespace-nowrap text-sm text-muted-foreground">
          Showing <span className="font-medium text-foreground">{filtered.length}</span> entries
        </p>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Rank</TableHead>
            <TableHead>User</TableHead>
            <TableHead>Barangay</TableHead>
            <TableHead className="text-right">Points</TableHead>
            <TableHead className="text-right">Trend</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filtered.length ? (
            filtered.map((entry) => (
              <TableRow key={entry.rank}>
                <TableCell>
                  <RankBadge rank={entry.rank} />
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2 font-medium text-foreground">
                    <span className="size-7 shrink-0 rounded-full bg-muted" />
                    {entry.name}
                  </div>
                </TableCell>
                <TableCell className="text-muted-foreground">{entry.barangay}</TableCell>
                <TableCell className="text-right font-medium text-foreground">
                  {entry.points.toLocaleString()}
                </TableCell>
                <TableCell>
                  <div className="flex justify-end">
                    <TrendIndicator trend={entry.trend} />
                  </div>
                </TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                No results found.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
