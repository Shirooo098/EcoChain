import { useRef, useState } from "react";
import { ImagePlus, Plus, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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

import {
  REWARD_CATEGORY_SUGGESTIONS,
  STOCK_STATUSES,
  type Reward,
  type StockStatus,
} from "@/types/reward";

interface AddRewardDialogProps {
  onAddReward: (reward: Omit<Reward, "id">) => void;
}

const emptyForm = {
  title: "",
  category: "",
  points: "",
  quantity: "",
  description: "",
  stockStatus: "In Stock" as StockStatus,
  image: "",
};

export function AddRewardDialog({ onAddReward }: AddRewardDialogProps) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function resetAndClose() {
    setForm(emptyForm);
    setError(null);
    setOpen(false);
  }

  function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please choose an image file.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setForm((f) => ({ ...f, image: reader.result as string }));
    };
    reader.readAsDataURL(file);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!form.title.trim()) {
      setError("Reward name is required.");
      return;
    }
    if (!form.category.trim()) {
      setError("Category is required.");
      return;
    }
    const points = Number(form.points);
    if (!Number.isFinite(points) || points <= 0) {
      setError("Points must be a positive number.");
      return;
    }
    const quantity = Number(form.quantity);
    if (!Number.isFinite(quantity) || quantity < 0 || !Number.isInteger(quantity)) {
      setError("Quantity must be a whole number, 0 or more.");
      return;
    }

    onAddReward({
      title: form.title.trim(),
      category: form.category.trim(),
      points,
      quantity,
      status: "Draft",
      stockStatus: form.stockStatus,
      description: form.description.trim(),
      image: form.image,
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

          <div className="grid max-h-[70vh] gap-4 overflow-y-auto py-4 pr-1">
            <div className="grid gap-2">
              <Label>Image</Label>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImageChange}
              />

              {form.image ? (
                <div className="relative w-fit">
                  <img
                    src={form.image}
                    alt="Reward preview"
                    className="size-24 rounded-lg border object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, image: "" }))}
                    className="absolute -right-2 -top-2 rounded-full bg-destructive p-1 text-destructive-foreground"
                    aria-label="Remove image"
                  >
                    <X className="size-3" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex size-24 flex-col items-center justify-center gap-1 rounded-lg border border-dashed text-muted-foreground hover:bg-accent"
                >
                  <ImagePlus className="size-5" />
                  <span className="text-xs">Upload</span>
                </button>
              )}
            </div>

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
              <Input
                id="reward-category"
                list="reward-category-suggestions"
                placeholder="e.g. Food, or type your own"
                value={form.category}
                onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
              />
              <datalist id="reward-category-suggestions">
                {REWARD_CATEGORY_SUGGESTIONS.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </div>

            <div className="grid grid-cols-2 gap-4">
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

              <div className="grid gap-2">
                <Label htmlFor="reward-quantity">Quantity in stock</Label>
                <Input
                  id="reward-quantity"
                  type="number"
                  min={0}
                  placeholder="e.g. 50"
                  value={form.quantity}
                  onChange={(e) => setForm((f) => ({ ...f, quantity: e.target.value }))}
                />
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="reward-stock">Stock status</Label>
              <Select
                value={form.stockStatus}
                onValueChange={(value) =>
                  setForm((f) => ({ ...f, stockStatus: value as StockStatus }))
                }
              >
                <SelectTrigger id="reward-stock" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STOCK_STATUSES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="reward-description">Description</Label>
              <Textarea
                id="reward-description"
                placeholder="What is this reward, and any redemption details..."
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                rows={3}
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