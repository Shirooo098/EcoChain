import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import { WASTE_COLORS as MATERIAL_COLORS } from "@/lib/waste-colors";
import type { MonthlyRecovery } from "@/types/analytics";

interface MaterialRecoveryChartProps {
  data: MonthlyRecovery[];
}

export function MaterialRecoveryChart({ data }: MaterialRecoveryChartProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base font-semibold">
          Material Recovery Breakdown (kg)
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="hsl(var(--border))" strokeDasharray="3 3" />
              <XAxis
                dataKey="month"
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
              />
              <Tooltip
                cursor={{ fill: "hsl(var(--muted))", opacity: 0.3 }}
                contentStyle={{
                  backgroundColor: "hsl(var(--popover))",
                  borderColor: "hsl(var(--border))",
                  borderRadius: 8,
                  fontSize: 12,
                  color: "hsl(var(--popover-foreground))",
                }}
              />
              <Bar dataKey="plastic" stackId="materials" fill={MATERIAL_COLORS.plastic} stroke="hsl(var(--card))" strokeWidth={1} />
              <Bar dataKey="paper" stackId="materials" fill={MATERIAL_COLORS.paper} stroke="hsl(var(--card))" strokeWidth={1} />
              <Bar dataKey="glass" stackId="materials" fill={MATERIAL_COLORS.glass} stroke="hsl(var(--card))" strokeWidth={1} />
              <Bar
                dataKey="metal"
                stackId="materials"
                fill={MATERIAL_COLORS.metal}
                stroke="hsl(var(--card))"
                strokeWidth={1}
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
          {Object.entries(MATERIAL_COLORS).map(([key, color]) => (
            <div key={key} className="flex items-center gap-1.5 capitalize">
              <span
                className="size-2.5 rounded-sm"
                style={{ backgroundColor: color }}
              />
              {key}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
