import React from "react"
import { useNavigate } from "react-router-dom"
import { useAuth } from "@/hooks/use-auth"
import { DashboardHeader } from "@/components/dashboard/dashboard-header"
import { StatsOverview } from "@/components/dashboard/stats-overview"
import { CollectionTrendsChart } from "@/components/dashboard/collection-trends-chart"
import { WasteCompositionChart } from "@/components/dashboard/waste-composition-chart"
import { LiveActivityFeed } from "@/components/dashboard/live-activity-feed"

// TODO: replace mock data with live API data once endpoints are available
const statsData = {
  totalUsers: "12,458",
  activeKiosks: "24/27",
  todaysDeposits: "842",
  totalCollected: "45.8t",
  rewardsDistributed: "1250k pts",
}

const collectionTrendsData = [
  { month: "Jan", paperCardboard: 600, plastic: 300 },
  { month: "Feb", paperCardboard: 620, plastic: 250 },
  { month: "Mar", paperCardboard: 1100, plastic: 400 },
  { month: "Apr", paperCardboard: 650, plastic: 300 },
  { month: "May", paperCardboard: 600, plastic: 260 },
  { month: "Jun", paperCardboard: 620, plastic: 350 },
]

const wasteCompositionData = [
  { name: "Plastic", value: 40, color: "hsl(var(--primary))" },
  { name: "Paper/Cardboard", value: 30, color: "hsl(38 92% 50%)" },
  { name: "Glass", value: 20, color: "hsl(160 84% 39%)" },
  { name: "Metal", value: 10, color: "hsl(var(--muted-foreground))" },
]

const activityData = [
  {
    transactionId: "TX-1029",
    kiosk: "K-123 Sto. Nino",
    materials: ["Plastic", "Aluminum"],
    weight: "1.2",
    time: "2 hours ago",
  },
  {
    transactionId: "TX-1028",
    kiosk: "K-123 Sto. Nino",
    materials: ["Paper, Cardboard"],
    weight: "2.5",
    time: "4 days ago",
  },
  {
    transactionId: "TX-1027",
    kiosk: "K-123 Sto. Nino",
    materials: ["Glass Bottles"],
    weight: "3.1",
    time: "7 days ago",
  },
]

export const DashboardPage: React.FC = () => {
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
            Dashboard Overview
          </h2>
          <p className="text-muted-foreground ui-label">
            Welcome to the EcoChain Governance Portal.
          </p>
        </div>

        <StatsOverview data={statsData} />

        <div className="grid gap-6 lg:grid-cols-3">
          <CollectionTrendsChart data={collectionTrendsData} />
          <WasteCompositionChart data={wasteCompositionData} />
        </div>

        <LiveActivityFeed entries={activityData} />
      </main>
    </div>
  )
}