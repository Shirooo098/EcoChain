import { useState } from "react";
import { Loader2, MapPin, Send, Users } from "lucide-react";
import { Loader2, MapPin, Send, Users } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { RichTextEditor } from "@/components/announcements/rich-text-editor";
import { sendAnnouncement } from "@/lib/announcements-api";
import type {
  AnnouncementDraft,
  AnnouncementPriority,
  AnnouncementTarget,
} from "@/types/announcement";

const BARANGAY_OPTIONS = ["Barangay San Roque", "Barangay Poblacion", "Barangay Sta. Cruz"];

// TODO: replace with real kiosk data (e.g. fetched from your Kiosk Monitoring endpoint)
const KIOSK_OPTIONS = ["Lobby Kiosk", "Cafeteria Kiosk", "Main Entrance Kiosk"];

const PRIORITY_OPTIONS: { value: AnnouncementPriority; label: string }[] = [
  { value: "low", label: "Low / General" },
  { value: "medium", label: "Medium / Update" },
  { value: "high", label: "High / Emergency" },
];

const TITLE_MAX = 50;
const SUBTITLE_MAX = 150;
const BODY_MAX = 2000;

interface ComposeAnnouncementCardProps {
  onSent?: () => void;
}

export function ComposeAnnouncementCard({ onSent }: ComposeAnnouncementCardProps) {
export function ComposeAnnouncementCard({ onSent }: ComposeAnnouncementCardProps) {
  const [target, setTarget] = useState<AnnouncementTarget>("all");
  const [barangay, setBarangay] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [bodyHtml, setBodyHtml] = useState("");
  const [bodyTextLength, setBodyTextLength] = useState(0);
  const [priority, setPriority] = useState<AnnouncementPriority>("medium");
  const [startAtLocal, setStartAtLocal] = useState("");
  const [endAtLocal, setEndAtLocal] = useState("");
  const [slideDurationSeconds, setSlideDurationSeconds] = useState(10);
  const [allKiosks, setAllKiosks] = useState(true);
  const [selectedKiosks, setSelectedKiosks] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);

  function toggleKiosk(kiosk: string) {
    setSelectedKiosks((prev) =>
      prev.includes(kiosk) ? prev.filter((k) => k !== kiosk) : [...prev, kiosk]
    );
  }

  function validate(): string | null {
    if (!title.trim()) return "Title is required.";
    if (title.length > TITLE_MAX) return `Title must be ${TITLE_MAX} characters or fewer.`;
    if (subtitle.length > SUBTITLE_MAX) return `Subtitle must be ${SUBTITLE_MAX} characters or fewer.`;
    if (!bodyTextLength) return "Message body is required.";
    if (bodyTextLength > BODY_MAX) return `Message must be ${BODY_MAX} characters or fewer.`;
    if (target === "barangay" && !barangay) return "Pick a barangay to target.";
    if (!allKiosks && selectedKiosks.length === 0) return "Select at least one kiosk, or choose All Kiosks.";
    if (startAtLocal && endAtLocal && new Date(endAtLocal) <= new Date(startAtLocal)) {
      return "End date must be after start date.";
    }
    if (slideDurationSeconds <= 0) return "Slide duration must be greater than 0 seconds.";
    return null;
  }

  async function handleSend() {
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    const draft: AnnouncementDraft = {
    const draft: AnnouncementDraft = {
      target,
      barangay: target === "barangay" ? barangay : null,
      title: title.trim(),
      subtitle: subtitle.trim() || null,
      body: bodyHtml,
      priority,
      startAt: startAtLocal ? new Date(startAtLocal).toISOString() : null,
      endAt: endAtLocal ? new Date(endAtLocal).toISOString() : null,
      slideDurationSeconds,
      kioskIds: allKiosks ? null : selectedKiosks,
    };

    setIsSending(true);
    setError(null);

    try {
      await sendAnnouncement(draft);

      toast.success("Announcement sent!");
      setTitle("");
      setSubtitle("");
      setBodyHtml("");
      setBodyTextLength(0);
      setPriority("medium");
      setStartAtLocal("");
      setEndAtLocal("");
      setSlideDurationSeconds(10);
      setAllKiosks(true);
      setSelectedKiosks([]);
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
            Send push notifications to mobile app users and kiosk displays.
          </p>
        </div>

        {/* Target Audience */}
        <div className="flex flex-col items-center gap-2">
          <Label className="text-xs font-medium text-muted-foreground">Target Audience</Label>
          <div className="flex items-center gap-2 rounded-lg border p-1">
            <button
              type="button"
              onClick={() => setTarget("all")}
              disabled={isSending}
              disabled={isSending}
              className={
                target === "all"
                  ? "flex items-center gap-1.5 rounded-md bg-emerald-100 px-3 py-1.5 text-sm font-medium text-emerald-700"
                  : "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium text-muted-foreground hover:bg-accent disabled:opacity-50"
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
              disabled={isSending}
              className={
                target === "barangay"
                  ? "flex items-center gap-1.5 rounded-md bg-emerald-100 px-3 py-1.5 text-sm font-medium text-emerald-700"
                  : "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium text-muted-foreground hover:bg-accent disabled:opacity-50"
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

          {target === "all" && (
            <p className="text-xs text-muted-foreground">
              This notifies every mobile app user across all barangays.
            </p>
          )}
        </div>

        {/* Title */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="announcement-title">Announcement Title</Label>
            <span className={`text-xs ${title.length > TITLE_MAX ? "text-destructive" : "text-muted-foreground"}`}>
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
            <Label htmlFor="announcement-subtitle">Short Summary / Subtitle</Label>
            <span className={`text-xs ${subtitle.length > SUBTITLE_MAX ? "text-destructive" : "text-muted-foreground"}`}>
              {subtitle.length}/{SUBTITLE_MAX}
            </span>
          </div>
          <Input
            id="announcement-subtitle"
            placeholder="One sentence for quick scanning"
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
            disabled={isSending}
          />
        </div>

        {/* Body (rich text) */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <Label>Body Text</Label>
            <span className={`text-xs ${bodyTextLength > BODY_MAX ? "text-destructive" : "text-muted-foreground"}`}>
              {bodyTextLength}/{BODY_MAX}
            </span>
          </div>
          <RichTextEditor
            value={bodyHtml}
            disabled={isSending}
            onChange={(html, textLength) => {
              setBodyHtml(html);
              setBodyTextLength(textLength);
            }}
          />
        </div>

        {/* Priority */}
        <div className="flex flex-col gap-2">
          <Label>Priority Level</Label>
          <Select value={priority} onValueChange={(v) => setPriority(v as AnnouncementPriority)}>
            <SelectTrigger disabled={isSending}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PRIORITY_OPTIONS.map((p) => (
                <SelectItem key={p.value} value={p.value}>
                  {p.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Scheduling */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <Label htmlFor="announcement-start">Start Date & Time</Label>
            <Input
              id="announcement-start"
              type="datetime-local"
              value={startAtLocal}
              onChange={(e) => setStartAtLocal(e.target.value)}
              disabled={isSending}
            />
            <p className="text-xs text-muted-foreground">Leave blank to show immediately.</p>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="announcement-end">End Date & Time</Label>
            <Input
              id="announcement-end"
              type="datetime-local"
              value={endAtLocal}
              onChange={(e) => setEndAtLocal(e.target.value)}
              disabled={isSending}
            />
            <p className="text-xs text-muted-foreground">Leave blank for no expiration.</p>
          </div>
        </div>

        {/* Slide duration */}
        <div className="flex flex-col gap-2">
          <Label htmlFor="announcement-slide-duration">Slide Duration (seconds)</Label>
          <Input
            id="announcement-slide-duration"
            type="number"
            min={1}
            value={slideDurationSeconds}
            onChange={(e) => setSlideDurationSeconds(Number(e.target.value))}
            disabled={isSending}
            className="w-32"
          />
        </div>

        {/* Kiosk selection */}
        <div className="flex flex-col gap-2">
          <Label>Kiosk Selection</Label>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setAllKiosks(true);
                setSelectedKiosks([]);
              }}
              disabled={isSending}
              className={
                allKiosks
                  ? "rounded-md bg-emerald-100 px-3 py-1.5 text-sm font-medium text-emerald-700"
                  : "rounded-md border px-3 py-1.5 text-sm font-medium text-muted-foreground hover:bg-accent disabled:opacity-50"
              }
            >
              All Kiosks
            </button>
            {KIOSK_OPTIONS.map((kiosk) => (
              <button
                key={kiosk}
                type="button"
                onClick={() => {
                  setAllKiosks(false);
                  toggleKiosk(kiosk);
                }}
                disabled={isSending}
                className={
                  !allKiosks && selectedKiosks.includes(kiosk)
                    ? "rounded-md bg-emerald-100 px-3 py-1.5 text-sm font-medium text-emerald-700"
                    : "rounded-md border px-3 py-1.5 text-sm font-medium text-muted-foreground hover:bg-accent disabled:opacity-50"
                }
              >
                {kiosk}
              </button>
            ))}
          </div>
        </div>

        {error && <p className="text-center text-sm text-destructive">{error}</p>}
      </CardContent>

      <div className="flex justify-center border-t bg-muted/40 px-6 py-4">
        <Button onClick={handleSend} disabled={isSending} className="gap-2">
          {isSending ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
          {isSending ? "Sending..." : "Send Now"}
        <Button onClick={handleSend} disabled={isSending} className="gap-2">
          {isSending ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
          {isSending ? "Sending..." : "Send Now"}
        </Button>
      </div>
    </Card>
  );
}