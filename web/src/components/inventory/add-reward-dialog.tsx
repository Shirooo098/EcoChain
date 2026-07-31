import { useState } from "react";
import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { REWARD_CATEGORIES, type Reward, type RewardCategory } from "@/types/reward";

interface AddRewardDialogProps {
  onAddReward: (reward: Omit<Reward, "id">) => void;
}

const emptyForm = {
  title: "",
  category: "" as RewardCategory | "",
  points: "",
};

export function AddRewardDialog({ onAddReward }: AddRewardDialogProps) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState<string | null>(null);

  function resetAndClose() {
    setForm(emptyForm);
    setError(null);
    setOpen(false);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!form.title.trim()) {
      setError("Reward name is required.");
      return;
    }
    if (!form.category) {
      setError("Pick a category.");
      return;
    }
    const points = Number(form.points);
    if (!Number.isFinite(points) || points <= 0) {
      setError("Points must be a positive number.");
      return;
    }

    onAddReward({
      title: form.title.trim(),
      category: form.category,
      points,
      status: "Draft",
    });

    resetAndClose();
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next: boolean) => {
        setOpen(next);
        if (!next) {
          setForm(emptyForm);
          setError(null);
        }
      }}
    >
      <DialogTrigger>
        <Button>
          <Plus className="mr-1.5 size-4" />
          Add Reward
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Add reward</DialogTitle>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="reward-title">Reward name</Label>
              <Input
                id="reward-title"
                placeholder="e.g. Jollibee ₱50 Voucher"
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                autoFocus
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="reward-category">Category</Label>
              <Select
                value={form.category}
                onValueChange={(value) =>
  setForm((f) => ({ ...f, category: value as RewardCategory }))
}
              >
                <SelectTrigger id="reward-category">
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                  {REWARD_CATEGORIES.map((c) => (
                    <SelectItem key={c.value} value={c.value}>
                      {c.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="reward-points">Points required</Label>
              <Input
                id="reward-points"
                type="number"
                min={1}
                placeholder="e.g. 500"
                value={form.points}
                onChange={(e) => setForm((f) => ({ ...f, points: e.target.value }))}
              />
            </div>

            {error && <p className="text-sm text-destructive">{error}</p>}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={resetAndClose}>
              Cancel
            </Button>
            <Button type="submit">Add reward</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}