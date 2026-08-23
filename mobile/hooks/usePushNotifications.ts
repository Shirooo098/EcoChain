// mobile/hooks/usePushNotifications.ts
//
// Call this once near the top of your app, e.g. in app/_layout.tsx:
//
//   import { usePushNotifications } from "../hooks/usePushNotifications";
//   ...
//   function RootLayout() {
//     const { barangay } = useAuth();
//     usePushNotifications(barangay);
//     ...
//   }

import { useEffect, useRef } from "react";
import Constants, { ExecutionEnvironment } from "expo-constants";
// Type-only import — this has zero runtime effect, so it's safe to keep
// static. It only exists so TypeScript knows the shape of Subscription.
import type * as NotificationsType from "expo-notifications";

import { registerForPushNotificationsAsync } from "../lib/push-notifications";

// Expo Go can't do push notifications at all (SDK 53+) — the actual crash
// isn't from calling a notification API, it's from expo-notifications'
// module-level auto-registration side effect that fires the instant the
// module is imported. A regular `import * as Notifications from
// "expo-notifications"` at the top of this file runs that side effect on
// app startup regardless of any check afterward, which is exactly what was
// happening before. Dynamically importing the module only when we're
// NOT in Expo Go avoids ever triggering that side effect there.
const isExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

export function usePushNotifications(barangay?: string | null) {
  const notificationListener = useRef<NotificationsType.Subscription | null>(null);
  const responseListener = useRef<NotificationsType.Subscription | null>(null);

  useEffect(() => {
    if (isExpoGo) {
      // No-op in Expo Go — nothing to register, nothing to listen for.
      return;
    }

    let cancelled = false;

    (async () => {
      const Notifications: typeof NotificationsType = await import(
        "expo-notifications"
      );

      if (cancelled) return;

      registerForPushNotificationsAsync(barangay);

      // Fires when a notification arrives while the app is open.
      notificationListener.current =
        Notifications.addNotificationReceivedListener((notification) => {
          // Hook this into your existing announcements list (lib/announcements.ts)
          // if you want the in-app list to refresh live when a push comes in.
          console.log(
            "Notification received:",
            notification.request.content.title,
          );
        });

      // Fires when the user taps a notification (app was backgrounded/closed).
      responseListener.current =
        Notifications.addNotificationResponseReceivedListener((response) => {
          const announcementId =
            response.notification.request.content.data?.announcementId;
          console.log("Notification tapped, announcementId:", announcementId);
          // e.g. router.push(`/announcements/${announcementId}`)
        });
    })();

    return () => {
      cancelled = true;
      notificationListener.current?.remove();
      responseListener.current?.remove();
    };
  }, [barangay]);
}