export interface MonthlyRecovery {
  month: string;
  plastic: number;
  paper: number;
  glass: number;
  metal: number;
}

export type MetricTone = "success" | "warning";

export interface EfficiencyMetric {
  label: string;
  value: number; // percentage, 0-100
  tone: MetricTone;
}
