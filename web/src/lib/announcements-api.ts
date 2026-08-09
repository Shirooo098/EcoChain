import type { Announcement, AnnouncementDraft } from "@/types/announcement";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:5000";
const ANNOUNCEMENTS_URL = `${API_URL}/api/v1/announcements`;

export async function fetchAnnouncementHistory(search?: string): Promise<Announcement[]> {
  const params = search ? `?search=${encodeURIComponent(search)}` : "";
  const res = await fetch(`${ANNOUNCEMENTS_URL}${params}`, {
    credentials: "include",
  });
  if (!res.ok) throw new Error("Failed to load history.");
  const data = await res.json();
  return data.announcements ?? [];
}

export async function sendAnnouncement(draft: AnnouncementDraft): Promise<Announcement> {
  const res = await fetch(ANNOUNCEMENTS_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(draft),
  });

  if (!res.ok) {
    const data = await res.json().catch(() => null);
    throw new Error(data?.error ?? "Failed to send announcement.");
  }

  const data = await res.json();
  return data.announcement;
}