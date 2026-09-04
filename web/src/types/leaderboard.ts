export interface LeaderboardUser {
  id: string
  name: string
  username: string | null
  barangay: string | null
  avatar: string | null
  points: number
  rank: number
  isSelf: boolean
}

export interface LeaderboardResponse {
  users: LeaderboardUser[]
  hasMore: boolean
}
