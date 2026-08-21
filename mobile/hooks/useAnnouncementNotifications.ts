
import { useEffect, useRef } from "react";
import { AppState } from "react-native";
import * as Notifications from "expo-notifications";

import { fetchMyAnnouncements, getNotifiedIds, markAsNotified } from "../lib/announcements";

const POLL_INTERVAL_MS = 30_000; // check every 30 seconds while app is open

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
