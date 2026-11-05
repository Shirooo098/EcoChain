import React from "react"
import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import type { LucideIcon } from "lucide-react"

export interface StatCardProps {
  label: string
  value: string
  icon: LucideIcon
  iconClassName?: string
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  icon: Icon,
  iconClassName,
}) => {
  return (
    <Card>
      <CardContent className="p-5 space-y-3">
        <div
          className={cn(
            "h-9 w-9 rounded-lg flex items-center justify-center bg-muted text-muted-foreground",
            iconClassName
          )}
        >
          <Icon className="h-4 w-4" />
        </div>
        <div className="space-y-0.5">
          <p className="text-xs text-muted-foreground ui-label">{label}</p>
          <p className="text-xl font-bold tracking-tight tabular-nums">{value}</p>
        </div>
      </CardContent>
    </Card>
  )
}