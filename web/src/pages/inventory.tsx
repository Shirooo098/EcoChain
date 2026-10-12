
import { useEffect, useMemo, useState } from "react";
import { Search, Bell, Loader2 } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { AddRewardDialog } from "@/components/inventory/add-reward-dialog";
import { RewardsDataTable } from "@/components/inventory/rewards-data-table";
import {
  RedemptionsDataTable,
  type RedemptionRecord,
} from "@/components/inventory/redemptions-data-table";

import { DashboardHeader } from "@/components/dashboard/dashboard-header";

import {
  fetchRewards,
  createReward,
  updateReward,
  deleteReward,
  reorderRewards,
} from "@/lib/rewards";

import { fetchAdminRedemptions } from "@/lib/redemptions";

import type { Reward, RewardInput } from "@/types/reward";

export function InventoryPage() {
  // ==========================================
  // TABS
  // ==========================================

  const [tab, setTab] = useState<"catalog" | "redemptions">(
    "catalog"
  );

  // ==========================================
  // REWARDS STATE
  // ==========================================

  const [rewards, setRewards] = useState<Reward[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [query, setQuery] = useState("");

  // ==========================================
  // REDEMPTIONS STATE
  // ==========================================

  const [redemptions, setRedemptions] = useState<
    RedemptionRecord[]
  >([]);

  const [redemptionsLoading, setRedemptionsLoading] =
    useState(false);

  const [redemptionsError, setRedemptionsError] = useState<
    string | null
  >(null);

  // ==========================================
  // FETCH REWARDS
  // ==========================================

  useEffect(() => {
    let cancelled = false;

    setLoading(true);
    setError(null);

    fetchRewards()
      .then((data) => {
        if (!cancelled) {
          setRewards(data);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load rewards."
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // ==========================================
  // FETCH REDEMPTIONS
  // ==========================================

  useEffect(() => {
    if (tab !== "redemptions") return;

    let cancelled = false;

    setRedemptionsLoading(true);
    setRedemptionsError(null);

    fetchAdminRedemptions()
      .then((data) => {
        if (!cancelled) {
          setRedemptions(data);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setRedemptionsError(
            err instanceof Error
              ? err.message
              : "Failed to load redemption records."
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          setRedemptionsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [tab]);

  // ==========================================
  // ADD REWARD
  // ==========================================

  async function handleAddReward(
    newReward: RewardInput,
    imageFile: File | null
  ) {
    const created = await createReward(
      newReward,
      imageFile
    );

    setRewards((prev) => [...prev, created]);
  }

  // ==========================================
  // UPDATE REWARD
  // ==========================================

  async function handleUpdateReward(
    id: string,
    updates: Partial<RewardInput>,
    imageFile?: File | null,
    removeImage?: boolean
  ) {
    const updated = await updateReward(
      id,
      updates,
      imageFile,
      removeImage
    );

    setRewards((prev) =>
      prev.map((r) =>
        r.id === id ? updated : r
      )
    );
  }

  // ==========================================
  // DELETE REWARD
  // ==========================================

  async function handleDeleteReward(id: string) {
    const previous = rewards;

    // Optimistic update
    setRewards((cur) =>
      cur.filter((r) => r.id !== id)
    );

    try {
      await deleteReward(id);
    } catch (err) {
      // Rollback if deletion fails
      setRewards(previous);

      setError(
        err instanceof Error
          ? err.message
          : "Failed to delete reward."
      );
    }
  }

  // ==========================================
  // REORDER REWARDS
  // ==========================================

  async function handleReorder(
    reordered: Reward[]
  ) {
    const previous = rewards;

    // Optimistic update
    setRewards(reordered);

    try {
      await reorderRewards(
        reordered.map((r) => r.id)
      );
    } catch (err) {
      // Rollback if request fails
      setRewards(previous);

      setError(
        err instanceof Error
          ? err.message
          : "Failed to save the new order."
      );
    }
  }

  // ==========================================
  // FILTER REWARDS
  // ==========================================

  const filteredRewards = useMemo(() => {
    if (!query.trim()) return rewards;

    const q = query.trim().toLowerCase();

    return rewards.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q)
    );
  }, [rewards, query]);

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader />

      {/* =====================================
          INVENTORY HEADER
      ===================================== */}

      <header className="flex items-center justify-between border-b px-6 py-4">
        <h1 className="text-lg font-semibold text-foreground">
          Inventory
        </h1>

        <div className="flex items-center gap-4">
          {/* Search for catalog rewards */}
          {tab === "catalog" && (
            <div className="relative w-80">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

              <Input
                placeholder="Search rewards..."
                className="pl-9"
                value={query}
                onChange={(e) =>
                  setQuery(e.target.value)
                }
              />
            </div>
          )}

          {/* Notifications */}
          <button
            type="button"
            className="relative rounded-md p-2 text-muted-foreground hover:bg-accent hover:text-accent-foreground"
            aria-label="Notifications"
          >
            <Bell className="size-5" />

            <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-destructive" />
          </button>
        </div>
      </header>

      {/* =====================================
          MAIN CONTENT
      ===================================== */}

      <main className="px-6 py-6">
        {/* =====================================
            TABS AND ACTIONS
        ===================================== */}

        <div className="mb-6 flex items-center justify-between">
          <Tabs
            value={tab}
            onValueChange={(value) =>
              setTab(
                value as "catalog" | "redemptions"
              )
            }
          >
            <TabsList>
              <TabsTrigger value="catalog">
                Reward Catalog
              </TabsTrigger>

              <TabsTrigger value="redemptions">
                Redemption History
              </TabsTrigger>
            </TabsList>
          </Tabs>

          {/* Add Reward only for Catalog */}
          {tab === "catalog" && (
            <AddRewardDialog
              onAddReward={handleAddReward}
            />
          )}
        </div>

        {/* =====================================
            CATALOG TAB
        ===================================== */}

        {tab === "catalog" && (
          <div className="space-y-4">
            {/* Catalog Error */}
            {error && (
              <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                {error}
              </div>
            )}

            {/* Catalog Loading */}
            {loading ? (
              <div className="flex items-center justify-center gap-2 rounded-xl border border-dashed py-16 text-muted-foreground">
                <Loader2 className="size-4 animate-spin" />
                Loading rewards...
              </div>
            ) : (
              <RewardsDataTable
                data={filteredRewards}
                onUpdateReward={
                  handleUpdateReward
                }
                onDeleteReward={
                  handleDeleteReward
                }
                onReorder={handleReorder}
              />
            )}
          </div>
        )}

        {/* =====================================
            REDEMPTIONS TAB
        ===================================== */}

        {tab === "redemptions" && (
          <div className="space-y-4">
            {/* Redemption Error */}
            {redemptionsError && (
              <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                {redemptionsError}
              </div>
            )}

            {/* Redemption Loading */}
            {redemptionsLoading ? (
              <div className="flex items-center justify-center gap-2 rounded-xl border border-dashed py-16 text-muted-foreground">
                <Loader2 className="size-4 animate-spin" />
                Loading redemption records...
              </div>
            ) : !redemptionsError ? (
              <RedemptionsDataTable
                data={redemptions}
              />
            ) : null}
          </div>
        )}
      </main>
    </div>
  );
}
