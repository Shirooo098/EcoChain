import AsyncStorage from "@react-native-async-storage/async-storage";
import { apiRequest } from "./client";
import { fetchWithOfflineFallback, OfflineResult } from "./offline-cache";

export interface RawAnnouncement {
  id: string;
  title: string;
  description: string;
  priority: "low" | "medium" | "high";
  sentAt: string;
}

const readIdsKey = (userId?: string) =>
  `ecochain_read_announcement_ids:${userId || "anonymous"}`;

export function fetchMyAnnouncements(): Promise<
  OfflineResult<RawAnnouncement[]>
> {
  return fetchWithOfflineFallback("announcements", () =>
    apiRequest<RawAnnouncement[]>("/api/v1/announcements/mine"),
  );
}

export async function getReadIds(userId?: string): Promise<Set<string>> {
  try {
    const raw = await AsyncStorage.getItem(readIdsKey(userId));

    return new Set(raw ? JSON.parse(raw) : []);
  } catch {
    return new Set();
  }
}

export async function markAsRead(id: string, userId?: string): Promise<void> {
  const current = await getReadIds(userId);
  current.add(id);
  await AsyncStorage.setItem(readIdsKey(userId), JSON.stringify([...current]));
}

export function timeAgo(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const minutes = Math.floor(diffMs / 60000);

  if (minutes < 1) return "Just now";

  if (minutes < 60) return `${minutes} minute${minutes === 1 ? "" : "s"} ago`;
  const hours = Math.floor(minutes / 60);

  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.floor(hours / 24);

  return `${days} day${days === 1 ? "" : "s"} ago`;
}
