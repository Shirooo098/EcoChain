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

import { REWARD_CATEGORY_SUGGESTIONS, type RewardInput } from "@/types/reward";
import { rewardImageSchema } from "@/lib/rewards";

interface AddRewardDialogProps {
  onAddReward: (reward: RewardInput, imageFile: File | null) => Promise<void>;
}

const emptyForm = {
  title: "",
  category: "",
  points: "",
  quantity: "",
  description: "",
  imagePreview: "",
};

export function AddRewardDialog({ onAddReward }: AddRewardDialogProps) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function resetAndClose() {
    setForm(emptyForm);
    setImageFile(null);
    setError(null);
    setOpen(false);
  }

  function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!rewardImageSchema.safeParse(file).success) {
      setError("Image must be JPEG, PNG, or WebP and no larger than 5MB.");
      return;
    }

    setImageFile(file);

    const reader = new FileReader();
    reader.onload = () => {
      setForm((f) => ({ ...f, imagePreview: reader.result as string }));
    };
    reader.readAsDataURL(file);
  }

  function removeImage() {
    setForm((f) => ({ ...f, imagePreview: "" }));
    setImageFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function handleSubmit(e: React.FormEvent) {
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

    setError(null);
    setSubmitting(true);
    try {
      await onAddReward(
        {
          title: form.title.trim(),
          category: form.category.trim(),
          points,
          quantity,
          status: "Draft",
          description: form.description.trim(),
        },
        imageFile
      );
      resetAndClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add reward.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next: boolean) => {
        setOpen(next);
        if (!next) {
          setForm(emptyForm);
          setImageFile(null);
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

              {form.imagePreview ? (
                <div className="relative w-fit">
                  <img
                    src={form.imagePreview}
                    alt="Reward preview"
                    className="size-24 rounded-lg border object-cover"
                  />
                  <button
                    type="button"
                    onClick={removeImage}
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
                placeholder="Enter the reward name"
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
                placeholder="Select or enter a category"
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
                  placeholder="Enter points required"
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
                  placeholder="Enter available quantity"
                  value={form.quantity}
                  onChange={(e) => setForm((f) => ({ ...f, quantity: e.target.value }))}
                />
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="reward-description">Description</Label>
              <Textarea
                id="reward-description"
                placeholder="Enter reward details, eligibility, and redemption terms. (Optional) "
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                rows={3}
              />
            </div>

            {error && <p className="text-sm text-destructive">{error}</p>}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={resetAndClose} disabled={submitting}>
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? "Adding..." : "Add reward"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
