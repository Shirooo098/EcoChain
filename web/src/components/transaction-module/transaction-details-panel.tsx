import React, { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { ScanEye, AlertTriangle, CheckCircle2 } from "lucide-react"
import { rejectionReasonSchema } from "@/lib/adminRedemptions"
import type { TransactionRecord } from "@/types/transaction"

export interface TransactionDetailsPanelProps {
  transaction: TransactionRecord | null
  errorMessage: string | null
  justCompleted: boolean
  busy: boolean
  onComplete: () => void
  onReject: (reason: string) => void
}

export const TransactionDetailsPanel: React.FC<TransactionDetailsPanelProps> = ({
  transaction,
  errorMessage,
  justCompleted,
  busy,
  onComplete,
  onReject,
}) => {
  const [confirmAction, setConfirmAction] = useState<"complete" | "reject" | null>(null)
  const [reason, setReason] = useState("")
  const parsedReason = rejectionReasonSchema.safeParse(reason)

  const closeConfirm = () => {
    setConfirmAction(null)
    setReason("")
  }

  const handleConfirmed = () => {
    if (confirmAction === "complete") onComplete()

    if (confirmAction === "reject" && parsedReason.success) onReject(parsedReason.data)
    // Keeps the typed reason so a failed reject can be retried; the page remounts this panel on a new scan.
    setConfirmAction(null)
  }

  if (errorMessage && !transaction) {
    return (
      <Card role="alert" className="border-destructive/30">
        <CardContent className="p-4 sm:p-5 h-full min-h-64 flex flex-col items-center justify-center text-center gap-3">
          <div className="h-12 w-12 rounded-full bg-destructive/10 flex items-center justify-center">
            <AlertTriangle className="h-6 w-6 text-destructive" />
          </div>
          <h3 className="font-semibold ui-label">Invalid transaction</h3>
          <p className="text-sm text-muted-foreground max-w-xs ui-label">{errorMessage}</p>
        </CardContent>
      </Card>
    )
  }

  if (justCompleted && transaction) {
    return (
      <Card className="border-success/30">
        <CardContent className="p-4 sm:p-5 h-full min-h-64 flex flex-col items-center justify-center text-center gap-3">
          <div className="h-12 w-12 rounded-full bg-success/10 flex items-center justify-center">
            <CheckCircle2 className="h-6 w-6 text-success" />
          </div>
          <h3 className="font-semibold ui-label">Transaction completed</h3>
          <p className="text-sm text-muted-foreground ui-label">
            {transaction.claimCode} has been verified and closed.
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
            Scan a redemption QR code — the member's details will appear here for confirmation.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <>
      <Card>
        <CardContent className="p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold ui-label">Transaction Details</h3>
              <p className="text-xs text-muted-foreground ui-label">{transaction.claimCode}</p>
            </div>
            <Badge className="border-transparent bg-warning/10 text-warning">
              Pending
            </Badge>
          </div>

          <div className="space-y-1 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground ui-label">Member</span>
              <span className="font-medium">{transaction.memberName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground ui-label">Email</span>
              <span className="font-medium">{transaction.memberEmail}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground ui-label">Requested</span>
              <span className="font-medium">{transaction.requestedAt}</span>
            </div>
          </div>

          <div className="space-y-2 border-t border-border pt-3">
            {transaction.items.map((item) => (
              <div key={item.rewardId} className="flex justify-between text-sm">
                <span>
                  {item.title}
                  <span className="text-muted-foreground"> × {item.quantity}</span>
                </span>
                <span className="font-medium">{item.subtotalPoints.toLocaleString()} pts</span>
              </div>
            ))}
          </div>

          <div className="flex justify-between border-t border-border pt-3 text-sm font-semibold">
            <span>Total</span>
            <span>{transaction.pointsCost.toLocaleString()} pts</span>
          </div>

          {errorMessage && (
            <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
              {errorMessage} Rescan the code to check its current status before trying again.
            </p>
          )}

          <div className="flex flex-col sm:flex-row gap-2 pt-2">
            <Button onClick={() => setConfirmAction("complete")} disabled={busy} className="flex-1">
              Complete Transaction
            </Button>
            <Button onClick={() => setConfirmAction("reject")} disabled={busy} variant="outline" className="flex-1">
              Reject
            </Button>
          </div>
        </CardContent>
      </Card>

      <AlertDialog open={confirmAction !== null} onOpenChange={(open) => !open && closeConfirm()}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {confirmAction === "complete" ? "Complete this transaction?" : "Reject this transaction?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {confirmAction === "complete" ? (
                <>
                  This marks <strong>{transaction.claimCode}</strong> as claimed for{" "}
                  <strong>{transaction.memberName}</strong> ({transaction.pointsCost.toLocaleString()} pts,{" "}
                  {transaction.items.length} {transaction.items.length === 1 ? "item" : "items"}). This
                  cannot be undone.
                </>
              ) : (
                <>
                  This marks <strong>{transaction.claimCode}</strong> as rejected. The member will not be
                  able to claim these items with this code again. This cannot be undone.
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          {confirmAction === "reject" && (
            <div className="space-y-2">
              <Label htmlFor="rejection-reason">Rejection reason</Label>
              <Textarea
                id="rejection-reason"
                aria-describedby="rejection-reason-hint"
                maxLength={500}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
              <p id="rejection-reason-hint" className="text-xs text-muted-foreground">
                3 to 500 characters. The member will see this in their cancellation notification.
              </p>
            </div>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmed}
              disabled={busy || (confirmAction === "reject" && !parsedReason.success)}
              className={confirmAction === "reject" ? "bg-destructive text-destructive-foreground hover:bg-destructive/90" : undefined}
            >
              {confirmAction === "complete" ? "Complete Transaction" : "Reject Transaction"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}