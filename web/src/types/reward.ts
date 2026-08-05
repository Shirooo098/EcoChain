export type RewardCategory = "food" | "transport" | "bills" | "eco" | "entertainment";

export type RewardStatus = "Active" | "Draft";

export interface Reward {
  id: string;
  title: string;
  category: RewardCategory;
  points: number;
  status: RewardStatus;
}

export const REWARD_CATEGORIES: { value: RewardCategory; label: string }[] = [
  { value: "food", label: "Food" },
  { value: "transport", label: "Transport" },
  { value: "bills", label: "Bills" },
  { value: "eco", label: "Eco" },
  { value: "entertainment", label: "Entertainment" },
];