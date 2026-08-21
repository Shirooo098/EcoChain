import { useCallback, useEffect, useRef, useState } from "react";
import { AppState } from "react-native";
import { fetchMyAnnouncements, getReadIds } from "../lib/announcements";

const POLL_INTERVAL_MS = 30_000;

export function useUnreadAnnouncementsCount() {
  const [unreadCount, setUnreadCount] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const refresh = useCallback(async () => {
    try {
      const [announcements, readIds] = await Promise.all([
        fetchMyAnnouncements(),
        getReadIds(),
      ]);
      const unread = announcements.filter((a) => !readIds.has(a.id)).length;
      setUnreadCount(unread);
    } catch (error) {
      console.error("Failed to compute unread announcement count", error);
    }
  }, []);

  useEffect(() => {
    refresh();
    intervalRef.current = setInterval(refresh, POLL_INTERVAL_MS);

    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") refresh();
    });

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      subscription.remove();
    };
  }, [refresh]);

  return { unreadCount, refresh };
}