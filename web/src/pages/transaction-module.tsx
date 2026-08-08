import React, { useState } from "react"
import { DashboardHeader } from "@/components/dashboard/dashboard-header"
import { QrScannerPanel } from "@/components/transaction-module/qr-scanner-panel"
import { TransactionDetailsPanel } from "@/components/transaction-module/transaction-details-panel"
import { ManualEntryCard } from "@/components/transaction-module/manual-entry-card"
import { RecentTransactionsTable } from "@/components/transaction-module/recent-transactions-table"
import type { TransactionRecord } from "@/types/transaction"

// TODO: replace with real lookup against the backend once the redemption API exists
const mockPendingTransactions: Record<string, TransactionRecord> = {
  "TXN-1050": {
    id: "TXN-1050",
    memberName: "Juan Dela Cruz",
    reward: "₱100 Load Voucher",
    pointsCost: 5000,
    kiosk: "K-204 San Isidro Plaza",
    requestedAt: "Just now",
    status: "pending",
  },
}

const recentTransactionsData: TransactionRecord[] = [
  {
    id: "TXN-1049",
    memberName: "Elena Reyes",
    reward: "Reusable Tote Bag",
    pointsCost: 2000,
    kiosk: "K-105",
    requestedAt: "2026-08-03 09:40 AM",
    status: "verified",
    verifiedBy: "Admin User",
  },
  {
    id: "TXN-1048",
    memberName: "Mark Bautista",
    reward: "₱50 Load Voucher",
    pointsCost: 2500,
    kiosk: "K-302",
    requestedAt: "2026-08-03 08:15 AM",
    status: "rejected",
    verifiedBy: "Admin User",
  },
]

export const TransactionModulePage: React.FC = () => {
  const [scanned, setScanned] = useState<TransactionRecord | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [justCompleted, setJustCompleted] = useState(false)
  const [manualCode, setManualCode] = useState("")

  const lookupCode = (code: string) => {
    const match = mockPendingTransactions[code.trim().toUpperCase()]
    setJustCompleted(false)
    if (match) {
      setScanned(match)
      setErrorMessage(null)
    } else {
      setScanned(null)
      setErrorMessage("This code is invalid, expired, or already redeemed.")
    }
  }

  const handleComplete = () => {
    // TODO: call backend to mark transaction verified
    setJustCompleted(true)
  }

  const handleReject = () => {
    // TODO: call backend to mark transaction rejected
    setScanned(null)
    setErrorMessage(null)
  }

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors">
      <DashboardHeader />

      <main className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6">
        <div className="space-y-1">
          <h2 className="ui-label text-2xl font-bold tracking-tight">
            Transaction Verification
          </h2>
          <p className="ui-label text-muted-foreground">
            Scan a member's redemption QR code to confirm or reject the transaction.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <QrScannerPanel onDetected={lookupCode} />
          <TransactionDetailsPanel
            transaction={scanned}
            errorMessage={errorMessage}
            justCompleted={justCompleted}
            onComplete={handleComplete}
            onReject={handleReject}
          />
        </div>

        <ManualEntryCard
          value={manualCode}
          onChange={setManualCode}
          onVerify={() => lookupCode(manualCode)}
        />

        <RecentTransactionsTable entries={recentTransactionsData} />
      </main>
    </div>
  )
}