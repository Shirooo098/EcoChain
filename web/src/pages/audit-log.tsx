import React, { useState } from "react"
import { DashboardHeader } from "@/components/dashboard/dashboard-header"
import { AuditLogToolbar } from "@/components/audit-log/audit-log-toolbar"
import { AuditLogTable } from "@/components/audit-log/audit-log-table"
import type { AuditLogEntry } from "@/types/audit"

// TODO: replace mock data with live API data once endpoints are available
const auditLogData: AuditLogEntry[] = [
  {
    id: "AL-1001",
    timestamp: "2026-08-03 09:12 AM",
    actor: { name: "Admin User", role: "CEMO Director" },
    actionType: "update",
    action: "changed status to Maintenance",
    target: "Kiosk K-401",
    ipAddress: "192.168.1.24",
  },
  {
    id: "AL-1000",
    timestamp: "2026-08-02 04:45 PM",
    actor: { name: "Elena Reyes", role: "Moderator" },
    actionType: "approval",
    action: "approved reward redemption",
    target: "Reward RWD-2201",
    ipAddress: "192.168.1.31",
  },
  {
    id: "AL-0999",
    timestamp: "2026-08-02 11:03 AM",
    actor: { name: "Admin User", role: "CEMO Director" },
    actionType: "create",
    action: "added new kiosk",
    target: "Kiosk K-205",
    ipAddress: "192.168.1.24",
  },
  {
    id: "AL-0998",
    timestamp: "2026-08-01 08:20 AM",
    actor: { name: "Mark Bautista", role: "User" },
    actionType: "login",
    action: "signed in",
    target: "Web Portal",
    ipAddress: "10.0.4.12",
  },
  {
    id: "AL-0997",
    timestamp: "2026-07-31 02:15 PM",
    actor: { name: "Admin User", role: "CEMO Director" },
    actionType: "delete",
    action: "removed suspended user",
    target: "USR-7912",
    ipAddress: "192.168.1.24",
  },
]

export const AuditLogPage: React.FC = () => {
  const [query, setQuery] = useState("")

  const filteredEntries = auditLogData.filter((entry) => {
    const haystack = `${entry.actor.name} ${entry.action} ${entry.target}`.toLowerCase()
    return haystack.includes(query.toLowerCase())
  })

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors">
      <DashboardHeader />

      <main className="mx-auto max-w-7xl space-y-6 p-6">
        <div className="space-y-1">
          <h2 className="ui-label text-2xl font-bold tracking-tight">
            Audit Log
          </h2>
          <p className="ui-label text-muted-foreground">
            Track administrative actions and system events across the portal.
          </p>
        </div>

        <AuditLogToolbar query={query} onQueryChange={setQuery} />

        <AuditLogTable entries={filteredEntries} />
      </main>
    </div>
  )
}