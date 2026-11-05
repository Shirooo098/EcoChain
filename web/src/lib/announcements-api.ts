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
    title: z.string().trim().min(1, "Title is required.").max(80),
    body: z.string().trim().min(1, "Message is required.").max(500),
    subtitle: z.string().trim().max(120).nullable().optional().default(null),
    priority: z.enum(["low", "medium", "high"]).default("medium"),
    startAt: z.string().datetime().nullable().optional().default(null),
    endAt: z.string().datetime().nullable().optional().default(null),
    slideDurationSeconds: z
      .number({ message: "Slide duration must be a number." })
      .int()
      .min(3, "Slide duration must be at least 3 seconds.")
      .max(120, "Slide duration must be 120 seconds or less."),
  })
  .refine(
    (v) => (v.target === "barangay" ? !!v.barangay : v.barangay === null),
    { path: ["barangay"], message: "Please select a barangay." },
  )
  .refine(
    (v) =>
      !v.startAt || !v.endAt || new Date(v.endAt) > new Date(v.startAt),
    { path: ["endAt"], message: "End date must be after the start date." },
  );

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