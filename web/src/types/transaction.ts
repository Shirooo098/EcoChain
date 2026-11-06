export type TransactionStatus = "pending" | "verified" | "rejected" | "expired";

export interface TransactionLineItem {
  rewardId: string;
  title: string;
  quantity: number;
  pointsPerItem: number;
  subtotalPoints: number;
}

export interface TransactionRecord {
  id: string;           // redemption.id
  claimCode: string;
  memberName: string;
  memberEmail: string;
  items: TransactionLineItem[];
  pointsCost: number;    // totalPoints
  requestedAt: string;
  status: TransactionStatus;
  verifiedBy?: string;
  rejectionReason?: string;
}