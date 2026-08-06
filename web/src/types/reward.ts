export type RewardCategory = "essentials";

export type RewardStatus = "Active" | "Draft";

export interface Reward {
  id: string;
  title: string;
  category: RewardCategory;
  points: number;
  status: RewardStatus;
}

export const REWARD_CATEGORIES: { value: RewardCategory; label: string }[] = [
  { value: "essentials", label: "Essentials" },

];