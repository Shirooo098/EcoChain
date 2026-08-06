import React from "react"
import { useNavigate } from "react-router-dom"
import { useAuthContext } from "@/context/auth-context"
import { DashboardHeader } from "@/components/dashboard/dashboard-header"
import { SessionDetailsCard } from "@/components/dashboard/session-details-card"
import { PortalStatusCard } from "@/components/dashboard/portal-status-card"

export const DashboardPage: React.FC = () => {
  const { user, signOut } = useAuthContext()
  const navigate = useNavigate()

  const handleSignOut = async () => {
    await signOut()
    navigate("/login", { replace: true })
  }

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors">
      <DashboardHeader onSignOut={handleSignOut} />

      {/* Main Content */}
      <main className="max-w-7xl mx-auto p-6 space-y-6">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold tracking-tight">Dashboard</h2>
          <p className="text-muted-foreground">
            Welcome to the EcoChain Governance Portal.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <SessionDetailsCard user={user} />
          <PortalStatusCard />
        </div>
      </main>
    </div>
  )
}

