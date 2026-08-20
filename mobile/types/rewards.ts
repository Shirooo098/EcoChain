export type RedeemReward = {
  id: string;
  title: string;
  points: number;
  icon: string;
  description?: string;

  // Backend catalog fields
  image?: string; // Cloudinary URL
  category?: string;
  stock?: number; // Available inventory count
  stockStatus?: "In Stock" | "Limited Stock" | "Out of Stock";
};

export type RedemptionStatus =
  | "pending_pickup"
  | "collected"
  | "expired"
  | "cancelled";

export type RedemptionLineItem = {
  id: string;
  title: string;
  points: number;
  icon: string;
  image?: string;   // NEW
  quantity: number;
};

export type RedemptionResult = {
  id: string;
  claimCode: string;
  qrValue: string;
  status: RedemptionStatus;
  redeemedAt: string;
  expiresAt?: string;
  pickupLocation?: string;
  reward: {
    id: string;
    title: string;
    points: number;
    icon: string;
    image?: string;   // NEW
  };
  items?: RedemptionLineItem[];
};

export type CartItem = RedeemReward & {
  quantity: number;
};
