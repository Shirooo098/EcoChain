import React from "react"
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card"
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts"

export interface WasteCompositionSlice {
  name: string
  value: number
  color: string
}

export interface WasteCompositionChartProps {
  data: WasteCompositionSlice[]
}

export const WasteCompositionChart: React.FC<WasteCompositionChartProps> = ({
  data,
}) => {
  return (
    <Card>
     <CardHeader>
        <CardTitle className="text-base font-semibold ui-label">
            Waste Composition
        </CardTitle>
     </CardHeader>
      <CardContent className="space-y-4">
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                innerRadius="70%"
                outerRadius="100%"
                paddingAngle={4}
                startAngle={90}
                endAngle={-270}
              >
                {data.map((slice) => (
                  <Cell key={slice.name} fill={slice.color} stroke="none" />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  borderColor: "hsl(var(--border))",
                  borderRadius: "var(--radius-md)",
                  fontSize: 12,
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-4">
          {data.map((slice) => (
            <div key={slice.name} className="flex items-center gap-1.5">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: slice.color }}
              />
            <span className="text-xs text-muted-foreground ui-label">
            {slice.name}
            </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}