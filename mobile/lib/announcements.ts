import AsyncStorage from "@react-native-async-storage/async-storage";
import { apiRequest } from "./client";

export interface RawAnnouncement {
  id: string;
  title: string;
  description: string;
  priority: "low" | "medium" | "high";
  sentAt: string;
}

const READ_IDS_KEY = "ecochain_read_announcement_ids";

export async function fetchMyAnnouncements(): Promise<RawAnnouncement[]> {
  return apiRequest<RawAnnouncement[]>("/api/v1/announcements/mine");
}

export async function getReadIds(): Promise<Set<string>> {
  try {
    const raw = await AsyncStorage.getItem(READ_IDS_KEY);
    return new Set(raw ? JSON.parse(raw) : []);
  } catch {
    return new Set();
  }
}

export async function markAsRead(id: string): Promise<void> {
  const current = await getReadIds();
  current.add(id);
  await AsyncStorage.setItem(READ_IDS_KEY, JSON.stringify([...current]));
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


const NOTIFIED_IDS_KEY = "ecochain_notified_announcement_ids";


export async function getNotifiedIds(): Promise<Set<string>> {
  try {
    const raw = await AsyncStorage.getItem(NOTIFIED_IDS_KEY);
    return new Set(raw ? JSON.parse(raw) : []);
  } catch {
    return new Set();
  }
}

export async function markAsNotified(ids: string[]): Promise<void> {
  const current = await getNotifiedIds();
  ids.forEach((id) => current.add(id));
  await AsyncStorage.setItem(NOTIFIED_IDS_KEY, JSON.stringify([...current]));
}