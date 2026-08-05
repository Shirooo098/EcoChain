import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import type { EfficiencyMetric } from "@/types/analytics";

interface EfficiencyMetricsProps {
  metrics: EfficiencyMetric[];
}

export function EfficiencyMetrics({ metrics }: EfficiencyMetricsProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base font-semibold">Efficiency Metrics</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        {metrics.map((metric) => (
          <div key={metric.label} className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">{metric.label}</span>
              <span
                className={
                  metric.tone === "success"
                    ? "font-medium text-emerald-600"
                    : "font-medium text-amber-600"
                }
              >
                {metric.value}%
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
              <div
                className={
                  metric.tone === "success"
                    ? "h-full rounded-full bg-emerald-500 transition-all"
                    : "h-full rounded-full bg-amber-500 transition-all"
                }
                style={{ width: `${Math.min(100, Math.max(0, metric.value))}%` }}
              />
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
