import React, { useEffect, useRef, useState } from "react"
import { toast } from "sonner"
import { QrScannerPanel } from "@/components/transaction-module/qr-scanner-panel"
import { TransactionDetailsPanel } from "@/components/transaction-module/transaction-details-panel"
import { ManualEntryCard } from "@/components/transaction-module/manual-entry-card"
import { RecentTransactionsTable } from "@/components/transaction-module/recent-transactions-table"
import type { TransactionRecord } from "@/types/transaction"
import { scanRedemption, confirmRedemption, rejectRedemption, fetchRecentRedemptions } from "@/lib/adminRedemptions"
import { PageShell } from "@/components/layout/page-shell";

export const TransactionModulePage: React.FC = () => {
  const [scanned, setScanned] = useState<TransactionRecord | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [justCompleted, setJustCompleted] = useState(false)
  const [manualCode, setManualCode] = useState("")
  const [recent, setRecent] = useState<TransactionRecord[]>([])
  const [recentError, setRecentError] = useState<string | null>(null)

  useEffect(() => {
    fetchRecentRedemptions()
      .then(setRecent)
      .catch((err) => {
        console.error("Failed to load recent transactions:", err)
        setRecentError(
          err instanceof Error ? err.message : "Couldn't load recent transactions. Refresh the page to try again."
        )
      })
  }, [])

  // one request at a time: blocks double submits and stops a late response landing on a newer scan
  const busyRef = useRef(false)
  const [busy, setBusy] = useState(false)

  const runExclusive = async (task: () => Promise<void>) => {
    if (busyRef.current) return
    busyRef.current = true
    setBusy(true)

    try {
      await task()
    } finally {
      busyRef.current = false
      setBusy(false)
    }
  }

  const lookupCode = (code: string) =>
    runExclusive(async () => {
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
    })

  const handleComplete = () =>
    runExclusive(async () => {
      if (!scanned) return

      try {
        const updated = await confirmRedemption(scanned.id)
        setScanned(updated)
        setJustCompleted(true)
        setRecent((prev) => [updated, ...prev])
        setErrorMessage(null)
      } catch (err) {
        // keep the scanned record so the moderator can rescan or retry
        setErrorMessage(err instanceof Error ? err.message : "Failed to confirm redemption.")
      }
    })

  const handleReject = (reason: string) =>
    runExclusive(async () => {
      if (!scanned) return

      try {
        const updated = await rejectRedemption(scanned.id, reason)
        setRecent((prev) => [updated, ...prev])
        setScanned(null)
        setErrorMessage(null)
        toast.success(`${updated.claimCode} was rejected.`)
      } catch (err) {
        // keep the scanned record so the moderator can rescan or retry
        setErrorMessage(err instanceof Error ? err.message : "Failed to reject redemption.")
      }
    })

  return (
    <PageShell
      title="Transaction Verification"
      description="Scan a member's redemption QR code to confirm or reject the transaction."
    >

      <div className="grid gap-6 lg:grid-cols-2">
        <QrScannerPanel onDetected={lookupCode} busy={busy} />
        <TransactionDetailsPanel
          key={scanned?.id ?? "none"}
          transaction={scanned}
          errorMessage={errorMessage}
          justCompleted={justCompleted}
          busy={busy}
          onComplete={handleComplete}
          onReject={handleReject}
        />
      </div>

      <ManualEntryCard
        value={manualCode}
        onChange={setManualCode}
        onVerify={() => lookupCode(manualCode)}
        busy={busy}
      />

      {recentError && (
        <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
          {recentError}
        </p>
      )}
      <RecentTransactionsTable entries={recent} />
    </PageShell>
  )
}