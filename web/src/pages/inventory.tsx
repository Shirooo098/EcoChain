import { useMemo, useState } from "react";
import { Search } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { AddRewardDialog } from "@/components/inventory/add-reward-dialog";
import { RewardCard } from "@/components/inventory/reward-card";

import type { Reward } from "@/types/reward";

const INITIAL_REWARDS: Reward[] = [
  { id: "1", title: "Jollibee ₱50 Voucher", category: "food", points: 500, status: "Active" },
  { id: "2", title: "Grab Ride ₱100", category: "transport", points: 950, status: "Active" },
  { id: "3", title: "Bayad Center ₱200 Credit", category: "bills", points: 1800, status: "Active" },
  { id: "4", title: "Plant 1 Tree Donation", category: "eco", points: 300, status: "Active" },
  { id: "5", title: "SM Cinema Ticket", category: "entertainment", points: 2500, status: "Draft" },
];

export default function InventoryPage() {
  const [rewards, setRewards] = useState<Reward[]>(INITIAL_REWARDS);
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<"catalog" | "redemptions">("catalog");

  function handleAddReward(newReward: Omit<Reward, "id">) {
    setRewards((prev) => [
      ...prev,
      { ...newReward, id: crypto.randomUUID() },
    ]);
  }

  function handleDeleteReward(id: string) {
    setRewards((prev) => prev.filter((r) => r.id !== id));
  }

  function handleEditReward(id: string) {
    // Wire this up to your edit dialog/route when it exists.
    console.log("Edit reward", id);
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
      <header className="flex items-center justify-between border-b px-6 py-4">
        <h1 className="text-lg font-semibold">Inventory</h1>
        <div className="relative w-80">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search kiosks, users..."
            className="pl-9"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </header>

      <main className="px-6 py-6">
        <div className="mb-6 flex items-center justify-between">
          <Tabs
  value={tab} onValueChange={(v: "catalog" | "redemptions") => setTab(v)}
>
            <TabsList>
              <TabsTrigger value="catalog">Catalog</TabsTrigger>
              <TabsTrigger value="redemptions">Redemptions</TabsTrigger>
            </TabsList>
          </Tabs>

          <AddRewardDialog onAddReward={handleAddReward} />
        </div>

        {tab === "catalog" ? (
          filteredRewards.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {filteredRewards.map((reward) => (
                <RewardCard
                  key={reward.id}
                  reward={reward}
                  onEdit={handleEditReward}
                  onDelete={handleDeleteReward}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed py-16 text-center text-muted-foreground">
              No rewards match "{query}".
            </div>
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