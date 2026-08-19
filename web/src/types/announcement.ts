export type AnnouncementTarget = "all" | "barangay";
export type AnnouncementPriority = "low" | "medium" | "high";

export interface AnnouncementDraft {
  target: AnnouncementTarget;
  barangay: string | null;
  title: string;
  subtitle: string | null;
  body: string;
  priority: AnnouncementPriority;
  startAt: string | null;
  endAt: string | null;
  slideDurationSeconds: number;
  kioskIds: string[] | null;
}

export interface Announcement extends AnnouncementDraft {
  id: string;
  status: "Draft" | "Sent";
  sentAt: string | null;
  sentById: string | null;
  sentByName: string | null;
  createdAt: string;
}
