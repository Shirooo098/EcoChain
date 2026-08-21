import type { IndividualEntry } from "@/types/leaderboard";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:5000";
const LEADERBOARD_URL = `${API_URL}/api/v1/leaderboard`;

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${LEADERBOARD_URL}${path}`, {
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    ...init,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new Error(body?.message ?? body?.error ?? `Request failed: ${res.status}`);
  }

  return res.json() as Promise<T>;
}

interface LeaderboardApiUser {
  id: string;
  name: string;
  barangay: string;
  avatar: string;
  points: number;
  rank: number;
}

interface LeaderboardApiResponse {
  users: LeaderboardApiUser[];
  hasMore: boolean;
}

export async function fetchIndividualLeaderboard(limit = 50): Promise<IndividualEntry[]> {
  const data = await request<LeaderboardApiResponse>(`?offset=0&limit=${limit}`);


  return data.users.map((u) => ({
    rank: u.rank,
    name: u.name,
    barangay: u.barangay,
    points: u.points,
    trend: "flat" as const,
  }));
}