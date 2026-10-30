import { useCallback, useEffect, useState } from "react";
import {
  Inbox,
  Loader2,
  MapPin,
  RefreshCw,
  Search,
  Users,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { fetchAnnouncementHistory } from "@/lib/announcements-api";
import type { Announcement } from "@/types/announcement";

interface AnnouncementHistoryProps {
  // Bump this from the parent (e.g. after a successful send) to force a reload.
  refreshKey?: number;
}

// Turns "<p>Hello!!1</p>" into "Hello!!1" (safe: never injects HTML into the page).
function stripHtml(html: string): string {
  if (!html) return "";
  const withSpaces = html.replace(/<\/(p|div|li|h[1-6])>|<br\s*\/?>/gi, " ");
  const doc = new DOMParser().parseFromString(withSpaces, "text/html");

  return (doc.body.textContent ?? "").replace(/\s+/g, " ").trim();
}

function formatDateTime(iso: string) {
  const date = new Date(iso);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function StatusPill({ status }: { status: string }) {
  const isSent = status?.toLowerCase() === "sent";

  return (
    <span
      className={`rounded-full px-2 py-0.5 text-[11px] font-medium capitalize ${
        isSent
          ? "bg-emerald-500/15 text-emerald-400"
          : "bg-muted text-muted-foreground"
      }`}
    >
      {status}
    </span>
  );
}

function PriorityPill({ priority }: { priority?: string }) {
  if (priority === "high") {
    return (
      <span className="rounded-full bg-red-500/15 px-2 py-0.5 text-[11px] font-medium text-red-500">
        High
      </span>
    );
  }

  if (priority === "low") {
    return (
      <span className="rounded-full bg-slate-500/20 px-2 py-0.5 text-[11px] font-medium text-slate-500">
        Low
      </span>
    );
  }

  return null; // normal priority: no badge, keeps the list clean
}

export function AnnouncementHistory({ refreshKey }: AnnouncementHistoryProps) {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (query: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const results = await fetchAnnouncementHistory(query || undefined);
      setAnnouncements(results);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load history.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Reload whenever the parent signals a new announcement was sent.
  useEffect(() => {
    load(search);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshKey]);

  // Debounced search-as-you-type.
  useEffect(() => {
    const timeout = setTimeout(() => load(search), 300);

    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  return (
    <section className="flex w-full flex-col overflow-hidden rounded-xl border bg-card text-card-foreground">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold">History</h2>
            <p className="text-sm text-muted-foreground">
              Previously sent announcements.
            </p>
          </div>
          {!isLoading && !error && (
            <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
              {announcements.length}{" "}
              {announcements.length === 1 ? "announcement" : "announcements"}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search title or message..."
              className="pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Button
            variant="outline"
            size="icon"
            onClick={() => load(search)}
            aria-label="Refresh"
            disabled={isLoading}
          >
            <RefreshCw className={`size-4 ${isLoading ? "animate-spin" : ""}`} />
          </Button>
        </div>
      </div>

      {/* List */}
      <div className="max-h-[calc(100vh-18rem)] min-h-[16rem] overflow-y-auto p-4">
        {isLoading && (
          <div className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" />
            Loading history...
          </div>
        )}

        {!isLoading && error && (
          <p className="py-12 text-center text-sm text-destructive">{error}</p>
        )}

        {!isLoading && !error && announcements.length === 0 && (
          <div className="flex flex-col items-center gap-2 py-12 text-center text-muted-foreground">
            <Inbox className="size-8 opacity-60" />
            <p className="text-sm">
              {search ? "No announcements match your search." : "No announcements sent yet."}
            </p>
          </div>
        )}

        {!isLoading && !error && announcements.length > 0 && (
          <ul className="flex flex-col gap-3">
            {announcements.map((a) => (
              <li
                key={a.id}
                className="rounded-lg border bg-background/40 p-4 transition-colors hover:bg-accent/30"
              >
                <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="font-medium leading-snug text-foreground">{a.title}</h3>
                      {a.subtitle && (
                        <p className="text-xs text-muted-foreground">{a.subtitle}</p>
                      )}
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <PriorityPill priority={a.priority} />
                      <StatusPill status={a.status} />
                    </div>
                  </div>

                <p className="mt-1.5 line-clamp-3 text-sm text-muted-foreground">
                  {stripHtml(a.body)}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5 rounded-md bg-muted px-2 py-1 font-medium text-foreground/80">
                    {a.target === "all" ? (
                      <>
                        <Users className="size-3.5" />
                        All Users
                      </>
                    ) : (
                      <>
                        <MapPin className="size-3.5" />
                        {a.barangay}
                      </>
                    )}
                  </span>
                  {a.sentByName && <span>by {a.sentByName}</span>}
                  <span className="ml-auto">{formatDateTime(a.sentAt ?? a.createdAt)}</span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}