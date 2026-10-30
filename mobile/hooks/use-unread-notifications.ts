
import { useCallback, useState } from "react";
import { useFocusEffect } from "expo-router";

import {
  fetchMyAnnouncements,
  getReadIds,
} from "../lib/announcements";

import { fetchMyNotifications } from "../lib/notifications";
import { useAuth } from "./use-auth";

export function useUnreadNotifications() {
  const { user } = useAuth();
  const userId = user?.id;
  const [unreadCount, setUnreadCount] = useState(0);

  const refreshUnreadCount = useCallback(async () => {
    if (!userId) {
      setUnreadCount(0);

      return;
    }

    const [announcementsResult, personalResult, readIdsResult] =
      await Promise.allSettled([
        fetchMyAnnouncements(),
        fetchMyNotifications(),
        getReadIds(userId),
      ]);

    let total = 0;

    if (
      announcementsResult.status === "fulfilled" &&
      readIdsResult.status === "fulfilled"
    ) {
      total += announcementsResult.value.data.filter(
        (announcement) =>
          !readIdsResult.value.has(announcement.id),
      ).length;
    }

    if (personalResult.status === "fulfilled") {
      total += personalResult.value.filter(
        (notification) => !notification.isRead,
      ).length;
    }

    setUnreadCount(total);
  }, [userId]);

  useFocusEffect(
    useCallback(() => {
      void refreshUnreadCount();
    }, [refreshUnreadCount]),
  );

  return { unreadCount, refreshUnreadCount };
}
