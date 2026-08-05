import { Pencil, Rows3, Trash2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";

import type { Reward } from "@/types/reward";

interface RewardCardProps {
  reward: Reward;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}

export function RewardCard({ reward, onEdit, onDelete }: RewardCardProps) {
  return (
    <div className="rounded-xl border bg-card p-4 shadow-sm">
      <div className="flex items-start justify-between">
        <div className="flex size-9 items-center justify-center rounded-lg bg-muted">
          <Rows3 className="size-4 text-muted-foreground" />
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
        <p className="text-sm capitalize text-muted-foreground">{reward.category}</p>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <span className="font-semibold text-emerald-600">{reward.points} pts</span>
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
  );
}