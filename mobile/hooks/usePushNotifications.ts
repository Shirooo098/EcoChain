// Save this as mobile/hooks/usePushNotifications.ts
//
// Then call it once near the top of your app, e.g. in app/_layout.tsx:
//
//   import { usePushNotifications } from "../hooks/usePushNotifications";
//   ...
//   function RootLayout() {
//     const { barangay } = useAuth(); // however you currently access the logged-in user
//     usePushNotifications(barangay);
//     ...
//   }

import { useEffect, useRef } from "react";
import * as Notifications from "expo-notifications";

import { registerForPushNotificationsAsync } from "../lib/push-notifications";

export function usePushNotifications(barangay?: string | null) {
const notificationListener = useRef<Notifications.Subscription | null>(null);
const responseListener = useRef<Notifications.Subscription | null>(null);

  useEffect(() => {
    registerForPushNotificationsAsync(barangay);

    // Fires when a notification arrives while the app is open.
    notificationListener.current = Notifications.addNotificationReceivedListener(
      (notification) => {
        // Hook this into your existing announcements list (lib/announcements.ts)
        // if you want the in-app list to refresh live when a push comes in.
        console.log("Notification received:", notification.request.content.title);
      }
    );

    // Fires when the user taps a notification (app was backgrounded/closed).
    responseListener.current = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        const announcementId = response.notification.request.content.data?.announcementId;
        console.log("Notification tapped, announcementId:", announcementId);
        // e.g. router.push(`/announcements/${announcementId}`)
      }
    );

    return () => {
      notificationListener.current?.remove();
      responseListener.current?.remove();
    };
  }, [barangay]);
}
