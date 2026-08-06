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

export const REWARD_CATEGORY_SUGGESTIONS: string[] = [
  "Food",
  "Transport",
  "Bills",
  "Eco",
  "Entertainment",
];

export const STOCK_STATUSES: StockStatus[] = ["In Stock", "Limited Stock", "Out of Stock"];
