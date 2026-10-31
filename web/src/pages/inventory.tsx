
import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { AddRewardDialog } from "@/components/inventory/add-reward-dialog";
import { RewardsDataTable } from "@/components/inventory/rewards-data-table";
import {
  RedemptionsDataTable,
  type RedemptionRecord,
} from "@/components/inventory/redemptions-data-table";


import {
  fetchRewards,
  createReward,
  updateReward,
  deleteReward,
  reorderRewards,
} from "@/lib/rewards";

import { fetchAdminRedemptions } from "@/lib/redemptions";

import type { Reward, RewardInput } from "@/types/reward";
import { PageShell } from "@/components/layout/page-shell";
import { TableSkeleton } from "@/components/loading/skeletons";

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

  // revisiting the tab refetches in the background without re-showing the skeleton
  const [redemptionsLoaded, setRedemptionsLoaded] =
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
          setRedemptionsLoaded(true);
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
    <PageShell
      title="Inventory"
      description="Manage the reward catalog and review redemption history."
      actions={
        // Search for catalog rewards
        tab === "catalog" && (
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

            <Input
              type="search"
              aria-label="Search rewards"
              placeholder="Search rewards…"
              className="pl-9"
              value={query}
              onChange={(e) =>
                setQuery(e.target.value)
              }
            />
          </div>
        )
      }
    >
      {/* =====================================
          TABS AND ACTIONS
      ===================================== */}

      <div className="flex items-center justify-between">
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
            <TableSkeleton
              label="Loading rewards"
              columns={["Reward", "Category", "Description", "Points", "Quantity", "Stock", "Status"]}
            />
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
              searchQuery={query}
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
          {!redemptionsLoaded ? (
            <TableSkeleton
              label="Loading redemption records"
              columns={["Claim Code", "User", "Rewards", "Qty", "Points", "Status", "Pickup Location", "Redeemed At", "Processed By", "Actions"]}
            />
          ) : !redemptionsError ? (
            <RedemptionsDataTable
              data={redemptions}
            />
          ) : null}
        </div>
      )}
    </PageShell>
  );
}
