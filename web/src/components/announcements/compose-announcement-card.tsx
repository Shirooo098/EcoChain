import { useState } from "react";
import { Loader2, MapPin, Send, Users } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { sendAnnouncement } from "@/lib/announcements-api";
import type { AnnouncementDraft, AnnouncementTarget } from "@/types/announcement";

const BARANGAY_OPTIONS = ["Barangay San Roque", "Barangay Poblacion", "Barangay Sta. Cruz"];

const TITLE_MAX = 80;
const BODY_MAX = 500;

interface ComposeAnnouncementCardProps {
  // Fires after a successful send so a parent (e.g. the History tab) can refresh.
  onSent?: () => void;
}

export function ComposeAnnouncementCard({ onSent }: ComposeAnnouncementCardProps) {
  const [target, setTarget] = useState<AnnouncementTarget>("all");
  const [barangay, setBarangay] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);

  function validate(): string | null {
    if (!title.trim()) return "Title is required.";
    if (title.length > TITLE_MAX) return `Title must be ${TITLE_MAX} characters or fewer.`;
    if (!body.trim()) return "Message body is required.";
    if (body.length > BODY_MAX) return `Message must be ${BODY_MAX} characters or fewer.`;
    if (target === "barangay" && !barangay) return "Pick a barangay to target.";
    return null;
  }

  async function handleSend() {
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    const draft: AnnouncementDraft = {
      target,
      barangay: target === "barangay" ? barangay : null,
      title: title.trim(),
      body: body.trim(),
    };

    setIsSending(true);
    setError(null);

    try {
      await sendAnnouncement(draft);

      toast.success("Announcement sent!");
      setTitle("");
      setBody("");
      setBarangay(null);
      setTarget("all");
      onSent?.();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to send announcement.";
      setError(message);
      toast.error(message);
    } finally {
      setIsSending(false);
    }
  }

  return (
    <Card className="mx-auto w-full max-w-xl">
      <CardContent className="flex flex-col gap-6 pt-6">
        <div className="text-center">
          <h3 className="text-lg font-semibold text-foreground">Compose Announcement</h3>
          <p className="text-sm text-muted-foreground">
            Send push notifications to mobile app users.
          </p>
        </div>

        <div className="flex flex-col items-center gap-2">
          <Label className="text-xs font-medium text-muted-foreground">Target Audience</Label>
          <div className="flex items-center gap-2 rounded-lg border p-1">
            <button
              type="button"
              onClick={() => setTarget("all")}
              disabled={isSending}
              className={
                target === "all"
                  ? "flex items-center gap-1.5 rounded-md bg-emerald-100 px-3 py-1.5 text-sm font-medium text-emerald-700"
                  : "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium text-muted-foreground hover:bg-accent disabled:opacity-50"
              }
            >
              <Users className="size-4" />
              All Users
            </button>
            <button
              type="button"
              onClick={() => setTarget("barangay")}
              disabled={isSending}
              className={
                target === "barangay"
                  ? "flex items-center gap-1.5 rounded-md bg-emerald-100 px-3 py-1.5 text-sm font-medium text-emerald-700"
                  : "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium text-muted-foreground hover:bg-accent disabled:opacity-50"
              }
            >
              <MapPin className="size-4" />
              Specific Barangay
            </button>
          </div>

          {target === "barangay" && (
            <Select value={barangay ?? undefined} onValueChange={(v) => setBarangay(v ?? null)}>
              <SelectTrigger className="mt-2 w-full" disabled={isSending}>
                <SelectValue placeholder="Select a barangay" />
              </SelectTrigger>
              <SelectContent>
                {BARANGAY_OPTIONS.map((b) => (
                  <SelectItem key={b} value={b}>
                    {b}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          {target === "all" && (
            <p className="text-xs text-muted-foreground">
              This notifies every mobile app user across all barangays.
            </p>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="announcement-title">Title</Label>
            <span
              className={`text-xs ${
                title.length > TITLE_MAX ? "text-destructive" : "text-muted-foreground"
              }`}
            >
              {title.length}/{TITLE_MAX}
            </span>
          </div>
          <Input
            id="announcement-title"
            placeholder="e.g., Double Points Weekend!"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            disabled={isSending}
          />
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="announcement-body">Message Body</Label>
            <span
              className={`text-xs ${
                body.length > BODY_MAX ? "text-destructive" : "text-muted-foreground"
              }`}
            >
              {body.length}/{BODY_MAX}
            </span>
          </div>
          <Textarea
            id="announcement-body"
            placeholder="Write your announcement here..."
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={4}
            disabled={isSending}
          />
        </div>

        {error && <p className="text-center text-sm text-destructive">{error}</p>}
      </CardContent>

      <div className="flex justify-center border-t bg-muted/40 px-6 py-4">
        <Button onClick={handleSend} disabled={isSending} className="gap-2">
          {isSending ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
          {isSending ? "Sending..." : "Send Now"}
        </Button>
      </div>
    </Card>
  );
}
