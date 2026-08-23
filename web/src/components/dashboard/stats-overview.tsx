import React from "react"
import { Users, MapPin, Gift } from "lucide-react"
import { StatCard } from "@/components/dashboard/stat-card"

export interface StatsOverviewData {
  totalUsers: string
  activeKiosks: string
  pointsDistributed: string
}

export interface StatsOverviewProps {
  data: StatsOverviewData
}

export const StatsOverview: React.FC<StatsOverviewProps> = ({ data }) => {
  const stats = [
    {
      label: "Total Users",
      value: data.totalUsers,
      icon: Users,
      iconClassName: "bg-blue-500/10 text-blue-500",
    },
    {
      label: "Active Kiosks",
      value: data.activeKiosks,
      icon: MapPin,
      iconClassName: "bg-emerald-500/10 text-emerald-500",
    },
    {
      label: "Points Distributed",
      value: data.pointsDistributed,
      icon: Gift,
      iconClassName: "bg-pink-500/10 text-pink-500",
    },
  ]

  return (
    <div className="grid gap-4 grid-cols-1 sm:grid-cols-3">
      {stats.map((stat) => (
        <StatCard key={stat.label} {...stat} />
      ))}
    </div>
  )
}