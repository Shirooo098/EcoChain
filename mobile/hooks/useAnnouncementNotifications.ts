import { useEffect, useRef } from "react";
import { AppState } from "react-native";
import Constants, { ExecutionEnvironment } from "expo-constants";
// Type-only import — zero runtime effect, safe to keep static.
import type * as NotificationsType from "expo-notifications";

import { fetchMyAnnouncements, getNotifiedIds, markAsNotified } from "../lib/announcements";

const POLL_INTERVAL_MS = 30_000; // check every 30 seconds while app is open

// Same root cause as usePushNotifications.ts / lib/push-notifications.ts —
// a static `import * as Notifications from "expo-notifications"` triggers
// expo-notifications' module-level auto-registration side effect the
// instant this file loads, regardless of which API is actually called.
// Deferred behind this check + a dynamic import so it never fires in
// Expo Go. Announcement polling and read-tracking still work everywhere;
// only the actual OS notification is skipped in Expo Go, since local
// scheduling would otherwise still trip the same module-load side effect.
const isExpoGo =
  Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

let cachedNotifications: typeof NotificationsType | null = null;

async function loadNotifications(): Promise<typeof NotificationsType> {
  if (!cachedNotifications) {
    cachedNotifications = await import("expo-notifications");
  }
  return cachedNotifications;
}

async function checkForNewAnnouncements() {
  try {
    const announcements = await fetchMyAnnouncements();
    const notifiedIds = await getNotifiedIds();

    const isFirstRun = notifiedIds.size === 0;

    const unseen = announcements.filter((a) => !notifiedIds.has(a.id));
    if (unseen.length === 0) return;

    if (isFirstRun) {
      await markAsNotified(unseen.map((a) => a.id));
      return;
    }

    if (isExpoGo) {
      // Can't show OS notifications in Expo Go — still mark them seen so
      // the in-app list stays consistent, just silently, without an alert.
      await markAsNotified(unseen.map((a) => a.id));
      return;
    }

    const Notifications = await loadNotifications();

    for (const a of unseen) {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: a.title,
          body: a.description,
          data: { announcementId: a.id },
        },
        trigger: null,
      });
    }

    await markAsNotified(unseen.map((a) => a.id));
  } catch (error) {
    console.error("Failed to check for new announcements", error);
  }
}

export function useAnnouncementNotifications() {
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    checkForNewAnnouncements();

    intervalRef.current = setInterval(checkForNewAnnouncements, POLL_INTERVAL_MS);

    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        checkForNewAnnouncements();
      }
    });

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      subscription.remove();
    };
  }, []);
}