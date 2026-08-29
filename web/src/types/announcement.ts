export type AnnouncementTarget = "all" | "barangay";

export interface AnnouncementDraft {
  target: AnnouncementTarget;
  barangay?: string | null;
  title: string;
  body: string;
}

export interface Announcement extends AnnouncementDraft {
  id: string;
  sentAt: string;
  sentById: string | null;
  sentByName: string | null;
  status: string;
  createdAt: string;
}
