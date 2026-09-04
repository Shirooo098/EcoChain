import { useCallback, useEffect, useState } from "react";
import { Loader2, MapPin, RefreshCw, Search, Users } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

import { fetchAnnouncementHistory } from "@/lib/announcements-api";
import type { Announcement } from "@/types/announcement";

interface AnnouncementHistoryProps {
  // Bump this from the parent (e.g. after a successful send) to force a reload.
  refreshKey?: number;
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

  function formatDateTime(iso: string) {
    return new Date(iso).toLocaleString(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    });
  }

  return (
    <div className="flex flex-col w-full max-w-xl gap-4 mx-auto">
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute -translate-y-1/2 left-3 top-1/2 size-4 text-muted-foreground" />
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
        <p className="py-10 text-sm text-center text-destructive">{error}</p>
      )}

      {!isLoading && !error && announcements.length === 0 && (
        <p className="py-10 text-sm text-center text-muted-foreground">
          No announcements sent yet.
        </p>
      )}

      {!isLoading &&
        !error &&
        announcements.map((a) => (
          <Card key={a.id}>
            <CardContent className="flex flex-col gap-2 py-4">
              <div className="flex items-start justify-between gap-4">
                <h4 className="font-medium text-foreground">{a.title}</h4>
                <span className="text-xs whitespace-nowrap text-muted-foreground">
                  {formatDateTime(a.sentAt)}
                </span>
              </div>
              <p className="text-sm text-muted-foreground">{a.body}</p>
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
                <span>&middot; {a.status}</span>
              </div>
            </CardContent>
          </Card>
        ))}
    </div>
  );
}
