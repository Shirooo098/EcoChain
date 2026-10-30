import { useState } from "react";
import { Bell, CalendarClock, Loader2, MapPin, Send, Users } from "lucide-react";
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

import {
  announcementSchema,
  MARIKINA_BARANGAYS,
  sendAnnouncement,
} from "@/lib/announcements-api";
import type {
  AnnouncementDraft,
  AnnouncementPriority,
  AnnouncementTarget,
} from "@/types/announcement";

const TITLE_MAX = 80;
const SUBTITLE_MAX = 120;
const BODY_MAX = 500;

const PRIORITIES: {
  value: AnnouncementPriority;
  label: string;
  active: string;
}[] = [
  { value: "low", label: "Low", active: "bg-slate-500/20 text-slate-300" },
  { value: "medium", label: "Normal", active: "bg-sky-500/20 text-sky-300" },
  { value: "high", label: "High", active: "bg-red-500/20 text-red-300" },
];

function toIso(local: string): string | null {
  if (!local) return null;
  const d = new Date(local);

  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

interface ComposeAnnouncementCardProps {
  onSent?: () => void;
}

export function ComposeAnnouncementCard({ onSent }: ComposeAnnouncementCardProps) {
  const [target, setTarget] = useState<AnnouncementTarget>("all");
  const [barangay, setBarangay] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [body, setBody] = useState("");
  const [priority, setPriority] = useState<AnnouncementPriority>("medium");
  const [startAt, setStartAt] = useState("");
  const [endAt, setEndAt] = useState("");
  const [slideSeconds, setSlideSeconds] = useState("10");
  const [error, setError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);

  const isScheduled = !!startAt && new Date(startAt).getTime() > Date.now();

  function buildDraft(): AnnouncementDraft {
    return {
      target,
      barangay: target === "barangay" ? barangay : null,
      title: title.trim(),
      subtitle: subtitle.trim() || null,
      body: body.trim(),
      priority,
      startAt: toIso(startAt),
      endAt: toIso(endAt),
      slideDurationSeconds: Number(slideSeconds),
    };
  }

  function validate(draft: AnnouncementDraft): string | null {
    const result = announcementSchema.safeParse(draft);

    return result.success
      ? null
      : result.error.issues[0]?.message ?? "Invalid announcement.";
  }

  function resetForm() {
    setTarget("all");
    setBarangay(null);
    setTitle("");
    setSubtitle("");
    setBody("");
    setPriority("medium");
    setStartAt("");
    setEndAt("");
    setSlideSeconds("10");
  }

  async function handleSend() {
    const draft = buildDraft();
    const validationError = validate(draft);

    if (validationError) {
      setError(validationError);

      return;
    }

    setIsSending(true);
    setError(null);

    try {
      await sendAnnouncement(draft);
      toast.success(isScheduled ? "Announcement scheduled!" : "Announcement sent!");
      resetForm();
      onSent?.();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to send announcement.";

      setError(message);
      toast.error(message);
    } finally {
      setIsSending(false);
    }
  }

  const targetBtn = (active: boolean) =>
    active
      ? "flex items-center gap-1.5 rounded-md bg-emerald-100 px-3 py-1.5 text-sm font-medium text-emerald-700"
      : "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium text-muted-foreground hover:bg-accent disabled:opacity-50";

  return (
    <Card className="w-full">
      <CardContent className="flex flex-col gap-6 pt-6">
        <div className="text-center">
          <h3 className="text-lg font-semibold text-foreground">
            Compose Announcement
          </h3>
          <p className="text-sm text-muted-foreground">
            Publish an in-app announcement for mobile users.
          </p>
        </div>

        {/* Target audience */}
        <div className="flex flex-col items-center gap-2">
          <Label className="text-xs font-medium text-muted-foreground">
            Target Audience
          </Label>
          <div className="flex items-center gap-2 rounded-lg border p-1">
            <button
              type="button"
              onClick={() => setTarget("all")}
              disabled={isSending}
              className={targetBtn(target === "all")}
            >
              <Users className="size-4" />
              All Users
            </button>
            <button
              type="button"
              onClick={() => setTarget("barangay")}
              disabled={isSending}
              className={targetBtn(target === "barangay")}
            >
              <MapPin className="size-4" />
              Specific Barangay
            </button>
          </div>

          {target === "barangay" && (
            <Select
              value={barangay ?? undefined}
              onValueChange={(v) => setBarangay(v ?? null)}
            >
              <SelectTrigger className="mt-2 w-full" disabled={isSending}>
                <SelectValue placeholder="Select a barangay" />
              </SelectTrigger>
              <SelectContent>
                {MARIKINA_BARANGAYS.map((b) => (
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

        {/* Priority */}
        <div className="flex flex-col gap-2">
          <Label>Priority</Label>
          <div className="grid grid-cols-3 gap-1 rounded-lg border p-1">
            {PRIORITIES.map((p) => (
              <button
                key={p.value}
                type="button"
                disabled={isSending}
                onClick={() => setPriority(p.value)}
                className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                  priority === p.value
                    ? p.active
                    : "text-muted-foreground hover:bg-accent"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Title */}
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

        {/* Subtitle */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="announcement-subtitle">
              Subtitle <span className="text-muted-foreground">(optional)</span>
            </Label>
            <span
              className={`text-xs ${
                subtitle.length > SUBTITLE_MAX
                  ? "text-destructive"
                  : "text-muted-foreground"
              }`}
            >
              {subtitle.length}/{SUBTITLE_MAX}
            </span>
          </div>
          <Input
            id="announcement-subtitle"
            placeholder="e.g., Earn 2x points on all recyclables"
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
            disabled={isSending}
          />
        </div>

        {/* Body */}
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

        {/* Schedule + slide duration */}
        <div className="flex flex-col gap-3 rounded-lg border p-4">
          <div className="flex items-center gap-2 text-sm font-medium text-foreground">
            <CalendarClock className="size-4" />
            Schedule <span className="text-muted-foreground">(optional)</span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="announcement-start" className="text-xs text-muted-foreground">
                Start
              </Label>
              <Input
                id="announcement-start"
                type="datetime-local"
                value={startAt}
                onChange={(e) => setStartAt(e.target.value)}
                disabled={isSending}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="announcement-end" className="text-xs text-muted-foreground">
                End
              </Label>
              <Input
                id="announcement-end"
                type="datetime-local"
                value={endAt}
                min={startAt || undefined}
                onChange={(e) => setEndAt(e.target.value)}
                disabled={isSending}
              />
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            Leave empty to publish immediately with no end date.
          </p>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="announcement-slide" className="text-xs text-muted-foreground">
              Kiosk slide duration (seconds)
            </Label>
            <Input
              id="announcement-slide"
              type="number"
              min={3}
              max={120}
              value={slideSeconds}
              onChange={(e) => setSlideSeconds(e.target.value)}
              disabled={isSending}
              className="sm:w-40"
            />
          </div>
        </div>

        {/* Live preview */}
        <div className="flex flex-col gap-2">
          <Label className="text-xs font-medium text-muted-foreground">
            Mobile preview
          </Label>
          <div className="flex items-start gap-3 rounded-2xl border bg-background/60 p-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
              <Bell className="size-4" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="truncate text-sm font-semibold text-foreground">
                  {title.trim() || "Announcement title"}
                </p>
                <span className="shrink-0 text-[11px] text-muted-foreground">
                  now
                </span>
              </div>
              {subtitle.trim() && (
                <p className="truncate text-xs text-foreground/80">
                  {subtitle.trim()}
                </p>
              )}
              <p className="line-clamp-2 text-xs text-muted-foreground">
                {body.trim() || "Your message will appear here."}
              </p>
              {priority === "high" && (
                <span className="mt-1.5 inline-block rounded-full bg-red-500/15 px-2 py-0.5 text-[10px] font-medium text-red-300">
                  High priority
                </span>
              )}
            </div>
          </div>
        </div>

        {error && (
          <p className="text-center text-sm text-destructive">{error}</p>
        )}
      </CardContent>

      <div className="flex justify-center border-t bg-muted/40 px-6 py-4">
        <Button onClick={handleSend} disabled={isSending} className="gap-2">
          {isSending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : isScheduled ? (
            <CalendarClock className="size-4" />
          ) : (
            <Send className="size-4" />
          )}
          {isSending ? "Sending..." : isScheduled ? "Schedule" : "Send Now"}
        </Button>
      </div>
    </Card>
  );
}