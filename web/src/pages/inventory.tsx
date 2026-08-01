import { useMemo, useState } from "react";
import { Search, Bell } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { AddRewardDialog } from "@/components/inventory/add-reward-dialog";
import { RewardsDataTable } from "@/components/inventory/rewards-data-table";

import { DashboardHeader } from "@/components/dashboard/dashboard-header";

import type { Reward } from "@/types/reward";

const INITIAL_REWARDS: Reward[] = [
  { id: "1", title: "Jollibee ₱50 Voucher", category: "food", points: 500, status: "Active" },
  { id: "2", title: "Grab Ride ₱100", category: "transport", points: 950, status: "Active" },
  { id: "3", title: "Bayad Center ₱200 Credit", category: "bills", points: 1800, status: "Active" },
  { id: "4", title: "Plant 1 Tree Donation", category: "eco", points: 300, status: "Active" },
  { id: "5", title: "SM Cinema Ticket", category: "entertainment", points: 2500, status: "Draft" },
];

export function InventoryPage() {
  const [rewards, setRewards] = useState<Reward[]>(INITIAL_REWARDS);
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<"catalog" | "redemptions">("catalog");

  function handleAddReward(newReward: Omit<Reward, "id">) {
    setRewards((prev) => [
      ...prev,
      { ...newReward, id: crypto.randomUUID() },
    ]);
  }

  function handleUpdateReward(id: string, updates: Partial<Omit<Reward, "id">>) {
    setRewards((prev) =>
      prev.map((r) => (r.id === id ? { ...r, ...updates } : r))
    );
  }

  function handleDeleteReward(id: string) {
    setRewards((prev) => prev.filter((r) => r.id !== id));
  }

  const filteredRewards = useMemo(() => {
    if (!query.trim()) return rewards;

    const q = query.toLowerCase();

    return rewards.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q)
    );
  }, [rewards, query]);

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader />

      <header className="flex items-center justify-between border-b px-6 py-4">
        <h1 className="text-lg font-semibold text-foreground">
          Inventory
        </h1>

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

        {tab === "catalog" ? (
          <RewardsDataTable
            data={filteredRewards}
            onUpdateReward={handleUpdateReward}
            onDeleteReward={handleDeleteReward}
          />
        ) : (
          <div className="rounded-xl border border-dashed py-16 text-center text-muted-foreground">
            Redemptions view goes here.
          </div>
        )}
      </main>
    </div>
  );
}