export interface LeaderboardUser {
  id: string;
  name: string;
  barangay: string;
  avatar: string;
  points: number;
  rank: number;

  // Used to determine whether a user's rank has gone up or down.
  // Optional because the API may not always provide it.
  previousRank?: number;
}