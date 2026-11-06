import React, { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { cn } from "@/lib/utils"
import type { TransactionRecord, TransactionStatus } from "@/types/transaction"

export interface RecentTransactionsTableProps {
  entries: TransactionRecord[]
}

const statusConfig: Record<TransactionStatus, { label: string; className: string }> = {
  verified: { label: "Verified", className: "bg-success/10 text-success" },
  pending: { label: "Pending", className: "bg-warning/10 text-warning" },
  rejected: { label: "Rejected", className: "bg-destructive/10 text-destructive" },
  expired: { label: "Expired", className: "bg-muted text-muted-foreground" },
}

function summarizeItems(entry: TransactionRecord): string {
  if (!entry.items || entry.items.length === 0) return "—"

  if (entry.items.length === 1) return entry.items[0].title

  return `${entry.items.length} items`
}

export const RecentTransactionsTable: React.FC<RecentTransactionsTableProps> = ({
  entries,
}) => {
  const [selected, setSelected] = useState<TransactionRecord | null>(null)

  return (
    <>
      <Card>
        <CardContent className="p-4">
          <h3 className="font-semibold mb-3 ui-label">Recent Transactions</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[560px]">
              <thead>
                <tr className="text-left text-xs text-muted-foreground border-b border-border ui-label">
                  <th className="pb-2 font-medium">Claim Code</th>
                  <th className="pb-2 font-medium">Member</th>
                  <th className="pb-2 font-medium">Reward</th>
                  <th className="pb-2 font-medium">Status</th>
                  <th className="pb-2 font-medium text-right">Verified By</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((entry) => {
                  const config = statusConfig[entry.status]

                  return (
                    <tr
                      key={entry.id}
                      className="border-b border-border last:border-0 cursor-pointer hover:bg-muted/50"
                      onClick={() => setSelected(entry)}
                    >
                      <td className="py-3 font-medium">{entry.claimCode}</td>
                      <td className="py-3">{entry.memberName}</td>
                      <td className="py-3 text-muted-foreground">{summarizeItems(entry)}</td>
                      <td className="py-3">
                        <Badge className={cn("border-transparent", config.className)}>
                          {config.label}
                        </Badge>
                      </td>
                      <td className="py-3 text-right text-muted-foreground">
                        {entry.verifiedBy ?? "—"}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-w-md">
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle>{selected.claimCode}</DialogTitle>
              </DialogHeader>

              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Member</span>
                  <span className="font-medium">{selected.memberName}</span>
                </div>
                {selected.memberEmail && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Email</span>
                    <span className="font-medium">{selected.memberEmail}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Requested</span>
                  <span className="font-medium">{selected.requestedAt}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Status</span>
                  <Badge className={cn("border-transparent", statusConfig[selected.status].className)}>
                    {statusConfig[selected.status].label}
                  </Badge>
                </div>
                {selected.verifiedBy && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Verified by</span>
                    <span className="font-medium">{selected.verifiedBy}</span>
                  </div>
                )}
                {selected.status === "rejected" && (
                  <div className="pt-2">
                    <p className="text-muted-foreground">Rejection reason</p>
                    <p className="mt-1 whitespace-pre-wrap break-words font-medium">
                      {selected.rejectionReason || "—"}
                    </p>
                  </div>
                )}
              </div>

              <div className="space-y-2 border-t border-border pt-3">
                {selected.items.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No item details available.</p>
                ) : (
                  selected.items.map((item) => (
                    <div key={item.rewardId} className="flex justify-between text-sm">
                      <span>
                        {item.title}
                        <span className="text-muted-foreground"> × {item.quantity}</span>
                      </span>
                      <span className="font-medium">{item.subtotalPoints.toLocaleString()} pts</span>
                    </div>
                  ))
                )}
              </div>

              <div className="flex justify-between border-t border-border pt-3 text-sm font-semibold">
                <span>Total</span>
                <span>{selected.pointsCost.toLocaleString()} pts</span>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}