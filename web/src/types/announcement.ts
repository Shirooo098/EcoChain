export type AnnouncementTarget = "all" | "barangay";

export interface AnnouncementDraft {
  target: AnnouncementTarget;
  barangay: string | null;
  title: string;
  body: string;
}
