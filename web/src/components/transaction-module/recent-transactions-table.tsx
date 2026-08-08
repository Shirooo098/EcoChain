import React from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import type { TransactionRecord, TransactionStatus } from "@/types/transaction"

export interface RecentTransactionsTableProps {
  entries: TransactionRecord[]
}

const statusConfig: Record<TransactionStatus, { label: string; className: string }> = {
  verified: { label: "Verified", className: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" },
  pending: { label: "Pending", className: "bg-amber-500/10 text-amber-600 dark:text-amber-400" },
  rejected: { label: "Rejected", className: "bg-red-500/10 text-red-600 dark:text-red-400" },
}

export const RecentTransactionsTable: React.FC<RecentTransactionsTableProps> = ({
  entries,
}) => {
  return (
    <Card>
      <CardContent className="p-4">
        <h3 className="font-semibold mb-3 ui-label">Recent Transactions</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[560px]">
            <thead>
              <tr className="text-left text-xs text-muted-foreground border-b border-border ui-label">
                <th className="pb-2 font-medium">Transaction ID</th>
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
                  <tr key={entry.id} className="border-b border-border last:border-0">
                    <td className="py-3 font-medium">{entry.id}</td>
                    <td className="py-3">{entry.memberName}</td>
                    <td className="py-3 text-muted-foreground">{entry.reward}</td>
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
  )
}