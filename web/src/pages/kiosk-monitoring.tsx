import React from "react"
import { useNavigate } from "react-router-dom"
import { useAuth } from "@/hooks/use-auth"
import { DashboardHeader } from "@/components/dashboard/dashboard-header"
import { KioskMapPreview } from "@/components/kiosk-monitoring/kiosk-map-preview"
import { KioskTable } from "@/components/kiosk-monitoring/kiosk-table"
import type { KioskEntry } from "@/components/kiosk-monitoring/kiosk-table"

// TODO: replace mock data with live API data once endpoints are available
const kiosksData: KioskEntry[] = [
  {
    id: "K-204",
    location: "San Isidro Plaza",
    status: "online",
    fillLevels: { plastic: 25, paperCardboard: 5, glass: 30, metal: 5 },
    lastSync: "Just now",
  },
  {
    id: "K-105",
    location: "Maligaya High School",
    status: "online",
    fillLevels: { plastic: 20, paperCardboard: 15, glass: 10, metal: 10 },
    lastSync: "2 mins ago",
  },
  {
    id: "K-302",
    location: "Bagong Silang Market",
    status: "offline",
    fillLevels: { plastic: 20, paperCardboard: 15, glass: 15, metal: 5 },
    lastSync: "4 hours ago",
  },
  {
    id: "K-401",
    location: "Rosario Transport Terminal",
    status: "maintenance",
    fillLevels: { plastic: 0, paperCardboard: 0, glass: 0, metal: 0 },
    lastSync: "1 day ago",
  },
  {
    id: "K-205",
    location: "San Isidro Covered Court",
    status: "online",
    fillLevels: { plastic: 20, paperCardboard: 15, glass: 5, metal: 0 },
    lastSync: "5 mins ago",
  },
]

export const KioskMonitoringPage: React.FC = () => {
  const { signOut } = useAuth()
  const navigate = useNavigate()

  const handleSignOut = async () => {
    await signOut()
    navigate("/login", { replace: true })
  }

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors">
      <DashboardHeader onSignOut={handleSignOut} />

      <main className="max-w-7xl mx-auto p-6 space-y-6">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold tracking-tight ui-label">
            Kiosk Monitoring
          </h2>
          <p className="text-muted-foreground ui-label">
            Live status and fill levels across all deployed kiosks.
          </p>
        </div>

        <KioskMapPreview kiosks={kiosksData} />

        <KioskTable kiosks={kiosksData} />
      </main>
    </div>
  )
}