import type { Announcement, AnnouncementDraft } from "@/types/announcement";
import { z } from "zod";

export const MARIKINA_BARANGAYS = [
  "Barangka", "Calumpang", "Concepcion Uno", "Jesus De La Peña", "Malanday", "Nangka", "Parang", "San Roque",
  "Santa Elena", "Santo Niño", "Tañong", "Concepcion Dos", "Marikina Heights", "Industrial Valley", "Fortune", "Tumana",
] as const;

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:5000";
const ANNOUNCEMENTS_URL = `${API_URL}/api/v1/announcements`;
export const announcementSchema = z
  .object({
    target: z.enum(["all", "barangay"]),
    barangay: z.enum(MARIKINA_BARANGAYS).nullable().optional().default(null),
    title: z.string().trim().min(1).max(80),
    body: z.string().trim().min(1).max(500),
  })
  .refine((value) => value.target === "barangay" ? !!value.barangay : value.barangay === null, {
    path: ["barangay"],
    message: "Barangay must match the selected target.",
  });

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
  const validated = announcementSchema.parse(draft);
  const res = await fetch(ANNOUNCEMENTS_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(validated),
  });

  if (!res.ok) {
    const data = await res.json().catch(() => null);
    throw new Error(data?.error ?? "Failed to send announcement.");
  }

  const data = await res.json();
  return data.announcement;
}
