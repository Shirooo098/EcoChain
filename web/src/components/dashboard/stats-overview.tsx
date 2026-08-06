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
      iconClassName: "bg-blue-500/10 text-blue-500",
    },
    {
      label: "Active Kiosks",
      value: data.activeKiosks,
      icon: MapPin,
      iconClassName: "bg-emerald-500/10 text-emerald-500",
    },
    {
      label: "Today's Deposits",
      value: data.todaysDeposits,
      icon: Zap,
      iconClassName: "bg-amber-500/10 text-amber-500",
    },
    {
      label: "Total Collected",
      value: data.totalCollected,
      icon: Scale,
      iconClassName: "bg-violet-500/10 text-violet-500",
    },
    {
      label: "Rewards Distributed",
      value: data.rewardsDistributed,
      icon: Gift,
      iconClassName: "bg-pink-500/10 text-pink-500",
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