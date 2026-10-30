import React from "react"
import { Users, MapPin, Zap, Scale, Gift } from "lucide-react"
import { StatCard } from "@/components/dashboard/stat-card"

export interface StatsOverviewData {
  totalUsers: string
  activeKiosks: string
  todaysDeposits: string
  totalCollected: string
  rewardsDistributed: string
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
    },
    {
      label: "Active Kiosks",
      value: data.activeKiosks,
      icon: MapPin,
    },
    {
      label: "Today's Deposits",
      value: data.todaysDeposits,
      icon: Zap,
    },
    {
      label: "Total Collected",
      value: data.totalCollected,
      icon: Scale,
    },
    {
      label: "Rewards Distributed",
      value: data.rewardsDistributed,
      icon: Gift,
    },
  ]

  return (
    <div className="grid gap-4 grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
      {stats.map((stat) => (
        <StatCard key={stat.label} {...stat} />
      ))}
    </div>
  )
}