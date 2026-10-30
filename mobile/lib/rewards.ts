import { apiRequest } from "./client";
import { fetchWithOfflineFallback, OfflineResult } from "./offline-cache";
import type { RedeemReward } from "../types/rewards";

interface BackendReward {
  id: string;
  title: string;
  category: string;
  points: number;
  quantity: number;
  status: "Active" | "Draft";
  stockStatus: "In Stock" | "Limited Stock" | "Out of Stock";
  description: string;
  image: string;
}

// Fallback emoji per category when a reward has no uploaded image yet.
export const CATEGORY_ICONS: Record<string, string> = {
  Food: "🍚",
  Transport: "🚌",
  Bills: "🧾",
  Eco: "🌱",
  Entertainment: "🎬",
};

function toRedeemReward(r: BackendReward): RedeemReward {
  return {
    id: r.id,
    title: r.title,
    points: r.points,
    icon: CATEGORY_ICONS[r.category] ?? "🎁",
    description: r.description || undefined,
    image: r.image || undefined,
    category: r.category,
    stock: r.quantity,
    stockStatus: r.stockStatus,
  };
}

/** Live catalog, customer-visible rewards only (status === "Active"). */
export function fetchAvailableRewards(): Promise<
  OfflineResult<RedeemReward[]>
> {
  return fetchWithOfflineFallback("reward-catalog", async () => {
    const rows = await apiRequest<BackendReward[]>("/api/v1/user/rewards");

    return rows.map(toRedeemReward);
  });
}
