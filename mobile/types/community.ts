export type LeaderboardUser = {
  id: string;
  name: string;
  barangay: string;
  avatar: string;
  points: number;
  rank: number;
  previousRank?: number;
};


export type TimeframeTab = "week" | "month" | "all";
