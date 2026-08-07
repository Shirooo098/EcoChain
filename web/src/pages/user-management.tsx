import React from "react"
import { useNavigate } from "react-router-dom"
import { useAuth } from "@/hooks/use-auth"
import { DashboardHeader } from "@/components/dashboard/dashboard-header"
import { UserTable } from "@/components/user-management/user-table"
import type { UserEntry } from "@/components/user-management/user-table"

// TODO: replace mock data with live API data once endpoints are available
const usersData: UserEntry[] = [
  {
    id: "USR-8000",
    name: "Juan Dela Cruz",
    verified: true,
    barangay: "San Isidro",
    pointsBalance: 15420,
    status: "active",
  },
  {
    id: "USR-8001",
    name: "Elena Reyes",
    verified: false,
    barangay: "Bagong Silang",
    pointsBalance: 14890,
    status: "active",
  },
  {
    id: "USR-8002",
    name: "Mark Bautista",
    verified: true,
    barangay: "Maligaya",
    pointsBalance: 13200,
    status: "active",
  },
  {
    id: "USR-8003",
    name: "Ana Lim",
    verified: false,
    barangay: "San Isidro",
    pointsBalance: 12150,
    status: "active",
  },
  {
    id: "USR-8004",
    name: "Pedro Garcia",
    verified: true,
    barangay: "Rosario",
    pointsBalance: 11800,
    status: "active",
  },
]

export const UserManagementPage: React.FC = () => {
    

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors">
        <DashboardHeader />

      <main className="max-w-7xl mx-auto p-6 space-y-6">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold tracking-tight ui-label">
            User Management
          </h2>
        </div>

        <UserTable users={usersData} />
      </main>
    </div>
  )
}