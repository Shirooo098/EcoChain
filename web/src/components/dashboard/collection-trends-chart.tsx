import React from "react"
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card"
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts"

export interface CollectionTrendPoint {
  month: string
  paperCardboard: number
  plastic: number
}

export interface CollectionTrendsChartProps {
  data: CollectionTrendPoint[]
}

export const CollectionTrendsChart: React.FC<CollectionTrendsChartProps> = ({
  data,
}) => {
  return (
    <Card className="lg:col-span-2">
    <CardHeader className="flex-row items-center justify-between space-y-0">
    <CardTitle className="text-base font-semibold ui-label">
        Collection Trends (Last 6 Months)
    </CardTitle>
    <div className="text-xs text-muted-foreground border border-border rounded-md px-3 py-1.5 ui-label">
        All Materials
    </div>
    </CardHeader>
      <CardContent className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ left: -20, right: 10, top: 10 }}>
            <defs>
              <linearGradient id="paperGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="hsl(38 92% 50%)" stopOpacity={0.35} />
                <stop offset="100%" stopColor="hsl(38 92% 50%)" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="plasticGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="hsl(var(--border))" />
            <XAxis
              dataKey="month"
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "hsl(var(--card))",
                borderColor: "hsl(var(--border))",
                borderRadius: "var(--radius-md)",
                fontSize: 12,
              }}
            />
            <Area
              type="monotone"
              dataKey="paperCardboard"
              stroke="hsl(38 92% 50%)"
              strokeWidth={2}
              fill="url(#paperGradient)"
              name="Paper/Cardboard"
            />
            <Area
              type="monotone"
              dataKey="plastic"
              stroke="hsl(var(--primary))"
              strokeWidth={2}
              fill="url(#plasticGradient)"
              name="Plastic"
            />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}