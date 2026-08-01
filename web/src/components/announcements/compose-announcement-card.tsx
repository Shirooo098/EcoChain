import { useState } from "react";
import { Send, Users, MapPin } from "lucide-react";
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

import type { AnnouncementDraft, AnnouncementTarget } from "@/types/announcement";

const BARANGAY_OPTIONS = ["Barangay San Roque", "Barangay Poblacion", "Barangay Sta. Cruz"];

interface ComposeAnnouncementCardProps {
  onSend: (draft: AnnouncementDraft) => void;
}

export function ComposeAnnouncementCard({ onSend }: ComposeAnnouncementCardProps) {
  const [target, setTarget] = useState<AnnouncementTarget>("all");
  const [barangay, setBarangay] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [error, setError] = useState<string | null>(null);

  function handleSend() {
    if (!title.trim()) {
      setError("Title is required.");
      return;
    }
    if (!body.trim()) {
      setError("Message body is required.");
      return;
    }
    if (target === "barangay" && !barangay) {
      setError("Pick a barangay to target.");
      return;
    }

    onSend({
      target,
      barangay: target === "barangay" ? barangay : null,
      title: title.trim(),
      body: body.trim(),
    });

    toast.success("Announcement sent!");
    setTitle("");
    setBody("");
    setError(null);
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
              className={
                target === "all"
                  ? "flex items-center gap-1.5 rounded-md bg-emerald-100 px-3 py-1.5 text-sm font-medium text-emerald-700"
                  : "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium text-muted-foreground hover:bg-accent"
              }
            >
              <Users className="size-4" />
              All Users
            </button>
            <button
              type="button"
              onClick={() => setTarget("barangay")}
              className={
                target === "barangay"
                  ? "flex items-center gap-1.5 rounded-md bg-emerald-100 px-3 py-1.5 text-sm font-medium text-emerald-700"
                  : "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium text-muted-foreground hover:bg-accent"
              }
            >
              <MapPin className="size-4" />
              Specific Barangay
            </button>
          </div>

          {target === "barangay" && (
            <Select value={barangay ?? undefined} onValueChange={(v) => setBarangay(v ?? null)}>
              <SelectTrigger className="mt-2 w-full">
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
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="announcement-title">Title</Label>
          <Input
            id="announcement-title"
            placeholder="e.g., Double Points Weekend!"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="announcement-body">Message Body</Label>
          <Textarea
            id="announcement-body"
            placeholder="Write your announcement here..."
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={4}
          />
        </div>

        {error && <p className="text-center text-sm text-destructive">{error}</p>}
      </CardContent>

      <div className="flex justify-center border-t bg-muted/40 px-6 py-4">
        <Button onClick={handleSend} className="gap-2">
          <Send className="size-4" />
          Send Now
        </Button>
      </div>
    </Card>
  );
}
