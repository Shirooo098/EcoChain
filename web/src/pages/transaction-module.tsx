import React, { useEffect, useState } from "react"
import { DashboardHeader } from "@/components/dashboard/dashboard-header"
import { QrScannerPanel } from "@/components/transaction-module/qr-scanner-panel"
import { TransactionDetailsPanel } from "@/components/transaction-module/transaction-details-panel"
import { ManualEntryCard } from "@/components/transaction-module/manual-entry-card"
import { RecentTransactionsTable } from "@/components/transaction-module/recent-transactions-table"
import type { TransactionRecord } from "@/types/transaction"
import { scanRedemption, confirmRedemption, rejectRedemption, fetchRecentRedemptions } from "@/lib/adminRedemptions"

export const TransactionModulePage: React.FC = () => {
  const [scanned, setScanned] = useState<TransactionRecord | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [justCompleted, setJustCompleted] = useState(false)
  const [manualCode, setManualCode] = useState("")
  const [recent, setRecent] = useState<TransactionRecord[]>([])

  useEffect(() => {
    fetchRecentRedemptions()
      .then(setRecent)
      .catch((err) => console.error("Failed to load recent transactions:", err))
  }, [])

  const lookupCode = async (code: string) => {
    if (!code.trim()) return
    setJustCompleted(false)

    try {
      const record = await scanRedemption(code)
      setScanned(record)
      setErrorMessage(null)
    } catch (err) {
      setScanned(null)
      setErrorMessage(err instanceof Error ? err.message : "This code is invalid, expired, or already redeemed.")
    }
  }

  const handleComplete = async () => {
    if (!scanned) return

    try {
      const updated = await confirmRedemption(scanned.id)
      setScanned(updated)
      setJustCompleted(true)
      setRecent((prev) => [updated, ...prev])
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Failed to confirm redemption.")
      setScanned(null)
    }
  }

  const handleReject = async () => {
    if (!scanned) return

    try {
      const updated = await rejectRedemption(scanned.id)
      setRecent((prev) => [updated, ...prev])
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Failed to reject redemption.")
    } finally {
      setScanned(null)
      setErrorMessage(null)
    }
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

        <RecentTransactionsTable entries={recent} />
      </main>
    </div>
  )
}