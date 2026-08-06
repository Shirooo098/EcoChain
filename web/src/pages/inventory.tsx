import { useEffect, useMemo, useState } from "react";
import { Search, Bell, Loader2 } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { AddRewardDialog } from "@/components/inventory/add-reward-dialog";
import { RewardsDataTable } from "@/components/inventory/rewards-data-table";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";

import { fetchRewards, createReward, updateReward, deleteReward, reorderRewards } from "@/lib/rewards";

import type { Reward, RewardInput } from "@/types/reward";

export function InventoryPage() {
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<"catalog" | "redemptions">("catalog");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchRewards()
      .then((data) => {
        if (!cancelled) setRewards(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Failed to load rewards.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleAddReward(newReward: RewardInput, imageFile: File | null) {
    const created = await createReward(newReward, imageFile);
    setRewards((prev) => [...prev, created]);
  }

  async function handleUpdateReward(
    id: string,
    updates: Partial<RewardInput>,
    imageFile?: File | null,
    removeImage?: boolean
  ) {
    const updated = await updateReward(id, updates, imageFile, removeImage);
    setRewards((prev) => prev.map((r) => (r.id === id ? updated : r)));
  }

  async function handleDeleteReward(id: string) {
    const previous = rewards;
    setRewards((cur) => cur.filter((r) => r.id !== id)); // optimistic
    try {
      await deleteReward(id);
    } catch (err) {
      setRewards(previous); // roll back if the server rejects it
      setError(err instanceof Error ? err.message : "Failed to delete reward.");
    }
  }

  async function handleReorder(reordered: Reward[]) {
    setRewards(reordered); // optimistic
    try {
      await reorderRewards(reordered.map((r) => r.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save the new order.");
    }
  }

  const filteredRewards = useMemo(() => {
    if (!query.trim()) return rewards;
    const q = query.toLowerCase();
    return rewards.filter(
      (r) => r.title.toLowerCase().includes(q) || r.category.toLowerCase().includes(q)
    );
  }, [rewards, query]);

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader />

      <header className="flex items-center justify-between border-b px-6 py-4">
        <h1 className="text-lg font-semibold text-foreground">Inventory</h1>

        <div className="flex items-center gap-4">
          <div className="relative w-80">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search rewards..."
              className="pl-9"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <button
            className="relative rounded-md p-2 text-muted-foreground hover:bg-accent hover:text-accent-foreground"
            aria-label="Notifications"
          >
            <Bell className="size-5" />
            <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-destructive" />
          </button>
        </div>
      </header>

      <main className="px-6 py-6">
        <div className="mb-6 flex items-center justify-between">
          <Tabs value={tab} onValueChange={(v) => setTab(v as typeof tab)}>
            <TabsList>
              <TabsTrigger value="catalog">Catalog</TabsTrigger>
              <TabsTrigger value="redemptions">Redemptions</TabsTrigger>
            </TabsList>
          </Tabs>

          <AddRewardDialog onAddReward={handleAddReward} />
        </div>

        {error && (
          <div className="mb-4 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-2 text-sm text-destructive">
            {error}
          </div>
        )}

        {tab === "catalog" ? (
          loading ? (
            <div className="flex items-center justify-center gap-2 rounded-xl border border-dashed py-16 text-muted-foreground">
              <Loader2 className="size-4 animate-spin" />
              Loading rewards...
            </div>
          ) : (
            <RewardsDataTable
              data={filteredRewards}
              onUpdateReward={handleUpdateReward}
              onDeleteReward={handleDeleteReward}
              onReorder={handleReorder}
            />
          )
        ) : (
          <div className="rounded-xl border border-dashed py-16 text-center text-muted-foreground">
            Redemptions view goes here.
          </div>
        )}
      </main>
    </div>
  );
}