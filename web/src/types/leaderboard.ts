export type LeaderboardView = "individual" | "school" | "barangay";
export type LeaderboardPeriod = "this-week" | "this-month" | "all-time";
export type TrendDirection = "up" | "down" | "flat";

export interface IndividualEntry {
  rank: number;
  name: string;
  barangay: string;
  points: number;
  trend: TrendDirection;
}

export interface SchoolEntry {
  rank: number;
  name: string;
  students: number;
  points: number;
  trend: TrendDirection;
}

export interface BarangayEntry {
  rank: number;
  name: string;
  activeUsers: number;
  points: number;
  trend: TrendDirection;
}
