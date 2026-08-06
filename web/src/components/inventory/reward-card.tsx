import { Pencil, Rows3, Trash2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";

import type { Reward } from "@/types/reward";

interface RewardCardProps {
  reward: Reward;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}

function stockBadgeClass(stockStatus: Reward["stockStatus"]) {
  switch (stockStatus) {
    case "In Stock":
      return "bg-emerald-100 text-emerald-700 hover:bg-emerald-100";
    case "Limited Stock":
      return "bg-amber-100 text-amber-700 hover:bg-amber-100";
    case "Out of Stock":
      return "bg-red-100 text-red-700 hover:bg-red-100";
  }
}

export function RewardCard({ reward, onEdit, onDelete }: RewardCardProps) {
  return (
    <div className="rounded-xl border bg-card p-4 shadow-sm">
      <div className="flex items-start justify-between">
        <div className="flex size-9 items-center justify-center overflow-hidden rounded-lg bg-muted">
          {reward.image ? (
            <img src={reward.image} alt={reward.title} className="size-full object-cover" />
          ) : (
            <Rows3 className="size-4 text-muted-foreground" />
          )}
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onEdit(reward.id)}
            className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
            aria-label={`Edit ${reward.title}`}
          >
            <Pencil className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(reward.id)}
            className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-destructive"
            aria-label={`Delete ${reward.title}`}
          >
            <Trash2 className="size-4" />
          </button>
        </div>
      </div>

      <div className="mt-3">
        <p className="font-medium leading-tight">{reward.title}</p>
        <p className="text-sm text-muted-foreground">{reward.category}</p>
        {reward.description && (
          <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{reward.description}</p>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between gap-2">
        <span className="font-semibold text-emerald-600">{reward.points} pts</span>
        <div className="flex items-center gap-1.5">
          <Badge variant="outline" className={stockBadgeClass(reward.stockStatus)}>
            {reward.stockStatus}
          </Badge>
          <Badge
            variant={reward.status === "Active" ? "default" : "secondary"}
            className={
              reward.status === "Active"
                ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-100"
                : ""
            }
          >
            {reward.status}
          </Badge>
        </div>
      </div>
    </div>
  );
}