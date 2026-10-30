export type AnnouncementTarget = "all" | "barangay";

export type AnnouncementPriority = "low" | "medium" | "high";

export interface AnnouncementDraft {
  target: AnnouncementTarget;
  barangay?: string | null;
  title: string;
  subtitle?: string | null;
  body: string;
  priority: AnnouncementPriority;
  startAt?: string | null;
  endAt?: string | null;
  slideDurationSeconds: number;
}

export interface Announcement extends AnnouncementDraft {
  id: string;
  sentAt: string;
  sentById: string | null;
  sentByName: string | null;
  status: string;
  createdAt: string;
}
