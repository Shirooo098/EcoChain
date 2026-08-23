import { apiRequest } from "./client";
import type { LeaderboardUser } from "../types/community";

interface LeaderboardResponse {
  users: LeaderboardUser[];
  hasMore: boolean;
}

export async function fetchLeaderboard(offset = 0, limit = 50): Promise<LeaderboardResponse> {
  return apiRequest<LeaderboardResponse>(`/api/v1/leaderboard?offset=${offset}&limit=${limit}`);
}

export async function fetchMyRank(): Promise<LeaderboardUser> {
  return apiRequest<LeaderboardUser>("/api/v1/leaderboard/me");
}