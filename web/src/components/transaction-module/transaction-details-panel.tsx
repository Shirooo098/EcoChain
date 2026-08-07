import React from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ScanEye, AlertTriangle, CheckCircle2 } from "lucide-react"
import type { TransactionRecord } from "@/types/transaction"

export interface TransactionDetailsPanelProps {
  transaction: TransactionRecord | null
  errorMessage: string | null
  justCompleted: boolean
  onComplete: () => void
  onReject: () => void
}

export const TransactionDetailsPanel: React.FC<TransactionDetailsPanelProps> = ({
  transaction,
  errorMessage,
  justCompleted,
  onComplete,
  onReject,
}) => {
  if (errorMessage) {
    return (
      <Card className="border-red-500/30">
        <CardContent className="p-4 sm:p-5 h-full min-h-64 flex flex-col items-center justify-center text-center gap-3">
          <div className="h-12 w-12 rounded-full bg-red-500/10 flex items-center justify-center">
            <AlertTriangle className="h-6 w-6 text-red-500" />
          </div>
          <h3 className="font-semibold ui-label">Invalid transaction</h3>
          <p className="text-sm text-muted-foreground max-w-xs ui-label">
            {errorMessage}
          </p>
        </CardContent>
      </Card>
    )
  }

  if (justCompleted && transaction) {
    return (
      <Card className="border-emerald-500/30">
        <CardContent className="p-4 sm:p-5 h-full min-h-64 flex flex-col items-center justify-center text-center gap-3">
          <div className="h-12 w-12 rounded-full bg-emerald-500/10 flex items-center justify-center">
            <CheckCircle2 className="h-6 w-6 text-emerald-500" />
          </div>
          <h3 className="font-semibold ui-label">Transaction completed</h3>
          <p className="text-sm text-muted-foreground ui-label">
            {transaction.id} has been verified and closed.
          </p>
        </CardContent>
      </Card>
    )
  }

  if (!transaction) {
    return (
      <Card>
        <CardContent className="p-4 sm:p-5 h-full min-h-64 flex flex-col items-center justify-center text-center gap-3">
          <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center">
            <ScanEye className="h-6 w-6 text-muted-foreground" />
          </div>
          <h3 className="font-semibold ui-label">No transaction scanned</h3>
          <p className="text-sm text-muted-foreground max-w-xs ui-label">
            Scan a redemption QR code — the member's details will appear here
            for confirmation.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardContent className="p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold ui-label">Transaction Details</h3>
          <Badge className="border-transparent bg-amber-500/10 text-amber-600 dark:text-amber-400">
            Pending
          </Badge>
        </div>

        <div className="space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground ui-label">Member</span>
            <span className="font-medium">{transaction.memberName}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground ui-label">Reward</span>
            <span className="font-medium">{transaction.reward}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground ui-label">Points Cost</span>
            <span className="font-medium">{transaction.pointsCost.toLocaleString()}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground ui-label">Kiosk</span>
            <span className="font-medium">{transaction.kiosk}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground ui-label">Requested</span>
            <span className="font-medium">{transaction.requestedAt}</span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2 pt-2">
          <Button onClick={onComplete} className="flex-1">
            Complete Transaction
          </Button>
          <Button onClick={onReject} variant="outline" className="flex-1">
            Reject
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}