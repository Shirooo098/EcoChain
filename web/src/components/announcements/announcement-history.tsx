import { useCallback, useEffect, useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  Clock,
  Loader2,
  MapPin,
  Monitor,
  RefreshCw,
  Search,
  Users,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

import { fetchAnnouncementHistory } from "@/lib/announcements-api";
import type { Announcement, AnnouncementPriority } from "@/types/announcement";

interface AnnouncementHistoryProps {
  refreshKey?: number;
}

const PRIORITY_STYLES: Record<AnnouncementPriority, string> = {
  low: "bg-slate-100 text-slate-700",
  medium: "bg-blue-100 text-blue-700",
  high: "bg-red-100 text-red-700",
};

const PRIORITY_LABELS: Record<AnnouncementPriority, string> = {
  low: "Low / General",
  medium: "Medium / Update",
  high: "High / Emergency",
};

export function AnnouncementHistory({ refreshKey }: AnnouncementHistoryProps) {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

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

  useEffect(() => {
    load(search);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshKey]);

  useEffect(() => {
    const timeout = setTimeout(() => load(search), 300);
    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  function toggleExpanded(id: string) {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  function formatDateTime(iso: string | null) {
    if (!iso) return "Not yet sent";
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return "Not yet sent";
    return date.toLocaleString(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    });
  }

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-4">
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search history..."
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

      {isLoading && (
        <div className="flex items-center justify-center gap-2 py-10 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" />
          Loading history...
        </div>
      )}

      {!isLoading && error && (
        <p className="py-10 text-center text-sm text-destructive">{error}</p>
      )}

      {!isLoading && !error && announcements.length === 0 && (
        <p className="py-10 text-center text-sm text-muted-foreground">
          No announcements sent yet.
        </p>
      )}

      {!isLoading &&
        !error &&
        announcements.map((a) => {
          const isExpanded = expandedIds.has(a.id);
          const kioskLabel =
            !a.kioskIds || a.kioskIds.length === 0 ? "All Kiosks" : a.kioskIds.join(", ");

          return (
            <Card key={a.id} className="overflow-hidden">
              <button
                type="button"
                onClick={() => toggleExpanded(a.id)}
                className="flex w-full flex-col gap-2 px-6 py-4 text-left"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex flex-col gap-0.5">
                    <div className="flex items-center gap-2">
                      <h4 className="font-medium text-foreground">{a.title}</h4>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${PRIORITY_STYLES[a.priority]}`}
                      >
                        {PRIORITY_LABELS[a.priority]}
                      </span>
                    </div>
                    {a.subtitle && (
                      <p className="text-sm text-muted-foreground">{a.subtitle}</p>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="whitespace-nowrap text-xs text-muted-foreground">
                      {formatDateTime(a.sentAt)}
                    </span>
                    {isExpanded ? (
                      <ChevronUp className="size-4 text-muted-foreground" />
                    ) : (
                      <ChevronDown className="size-4 text-muted-foreground" />
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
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
                  {a.sentByName && <span>&middot; by {a.sentByName}</span>}
                </div>
              </button>

              {isExpanded && (
                <CardContent className="flex flex-col gap-4 border-t bg-muted/30 pt-4">
                  <div
                    className="prose prose-sm max-w-none text-foreground"
                    dangerouslySetInnerHTML={{ __html: a.body }}
                  />

                  <div className="grid grid-cols-1 gap-3 text-xs text-muted-foreground sm:grid-cols-2">
                    <div className="flex items-center gap-1.5">
                      <Clock className="size-3.5" />
                      <span>
                        {a.startAt ? `Starts ${formatDateTime(a.startAt)}` : "Starts immediately"}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Clock className="size-3.5" />
                      <span>
                        {a.endAt ? `Ends ${formatDateTime(a.endAt)}` : "No expiration"}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Monitor className="size-3.5" />
                      <span>{kioskLabel}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Clock className="size-3.5" />
                      <span>{a.slideDurationSeconds}s per slide</span>
                    </div>
                  </div>
                </CardContent>
              )}
            </Card>
          );
        })}
    </div>
  );
}