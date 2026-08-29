export type LeaderboardUser = {
  id: string;
  name: string;
  barangay: string;
  avatar: string;
  points: number;
  rank: number;
  previousRank?: number;
  role?: "user" | "admin" | "moderator";
  isSelf?: boolean;
};

export type TimeframeTab = "week" | "month" | "all";
