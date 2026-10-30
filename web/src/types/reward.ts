export type RewardStatus = "Active" | "Draft";

export type StockStatus = "In Stock" | "Limited Stock" | "Out of Stock";

export interface Reward {
  id: string;
  title: string;
  category: string;
  points: number;
  quantity: number;
  status: RewardStatus;
  stockStatus: StockStatus;
  description: string;
  image: string;
}

// stockStatus is derived from quantity, never user-supplied — excluded from the input shape.
export type RewardInput = Omit<Reward, "id" | "image" | "stockStatus">;

/**
 * Single source of truth for stock-status thresholds. Used here for instant
 * frontend display, and mirrored server-side in rewards.routes.ts so the
 * stored value always agrees with what's shown.
 *   0 units   -> "Out of Stock"
 *   1-4 units -> "Limited Stock"
 *   5+ units  -> "In Stock"
 */
export function getStockStatus(quantity: number): StockStatus {
  if (quantity <= 0) return "Out of Stock";

  if (quantity < 5) return "Limited Stock";

  return "In Stock";
}

export const REWARD_CATEGORY_SUGGESTIONS: string[] = [
  "Food",
  "Transport",
  "Bills",
  "Eco",
  "Entertainment",
];

export const STOCK_STATUSES: StockStatus[] = ["In Stock", "Limited Stock", "Out of Stock"];