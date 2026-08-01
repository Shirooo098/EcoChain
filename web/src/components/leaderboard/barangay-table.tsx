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

import type { BarangayEntry } from "@/types/leaderboard";

interface BarangayTableProps {
  entries: BarangayEntry[];
  query: string;
  onQueryChange: (value: string) => void;
}

export function BarangayTable({ entries, query, onQueryChange }: BarangayTableProps) {
  const filtered = entries.filter((e) => e.name.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-4">
        <Input
          placeholder="Search barangays..."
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
            <TableHead>Barangay</TableHead>
            <TableHead>Active Users</TableHead>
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
                <TableCell className="font-medium text-foreground">{entry.name}</TableCell>
                <TableCell className="text-muted-foreground">
                  {entry.activeUsers.toLocaleString()}
                </TableCell>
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
