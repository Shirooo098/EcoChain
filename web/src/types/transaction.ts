export type TransactionStatus = "pending" | "verified" | "rejected"

export interface TransactionRecord {
  id: string
  memberName: string
  reward: string
  pointsCost: number
  kiosk: string
  requestedAt: string
  status: TransactionStatus
  verifiedBy?: string
}