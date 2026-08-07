import { Minus, TrendingDown, TrendingUp } from "lucide-react";

import type { TrendDirection } from "@/types/leaderboard";

export function TrendIndicator({ trend }: { trend: TrendDirection }) {
  if (trend === "up") {
    return <TrendingUp className="size-4 text-emerald-500" />;
  }
  if (trend === "down") {
    return <TrendingDown className="size-4 text-red-500" />;
  }
  return <Minus className="size-4 text-muted-foreground" />;
}
