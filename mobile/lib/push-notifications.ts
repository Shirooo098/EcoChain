// mobile/lib/push-notifications.ts
//
// Before this works, install the needed packages from your mobile folder:
//   npx expo install expo-notifications expo-device expo-constants

import * as Device from "expo-device";
import Constants, { ExecutionEnvironment } from "expo-constants";
import { Platform } from "react-native";
// Type-only import — zero runtime effect, TypeScript strips this entirely
// at compile time, so it's safe to keep static purely for typing.
import type * as NotificationsType from "expo-notifications";

import { apiRequest } from "./client";

// Expo Go can't do push notifications at all (SDK 53+). The crash wasn't
// coming from calling a notification API — it was from expo-notifications'
// own module-level auto-registration side effect, which fires the instant
// the module is imported. A static `import * as Notifications from
// "expo-notifications"` at the top of this file (plus the old top-level
// `Notifications.setNotificationHandler(...)` call, which is itself a
// module-load-time side effect) ran that on every app startup regardless
// of any check inside registerForPushNotificationsAsync. Both are now
// deferred behind this check and a dynamic import.
const isExpoGo =
  Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

// Ensures setNotificationHandler only runs once per app session, the first
// time it's actually needed — not at module-load time.
let handlerConfigured = false;

async function loadNotifications(): Promise<typeof NotificationsType> {
  const Notifications: typeof NotificationsType = await import(
    "expo-notifications"
  );

  if (!handlerConfigured) {
    // Controls how notifications behave while the app is open/foregrounded.
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
        shouldShowBanner: true,
        shouldShowList: true,
      }),
    });
    handlerConfigured = true;
  }

  return Notifications;
}

/**
 * Requests permission, grabs this device's Expo push token, and registers
 * it with your backend. Call this once after the user logs in (so you have
 * a valid auth token for apiRequest to attach).
 *
 * @param barangay - pass the logged-in user's barangay if you have it, so
 *   "Specific Barangay" announcements can target them correctly.
 */
export async function registerForPushNotificationsAsync(barangay?: string | null) {
  if (isExpoGo) {
    // No warning here — this is expected and silent, not an error state.
    // Expo Go simply can't do push notifications; a dev build can.
    return null;
  }

  if (!Device.isDevice) {
    console.warn("Push notifications require a physical device (not a simulator).");
    return null;
  }

  const Notifications = await loadNotifications();

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== "granted") {
    console.warn("Push notification permission was not granted.");
    return null;
  }

  // projectId comes from your app.json / app.config under expo.extra.eas.projectId
  // (this gets set automatically once you run `eas build` or `eas init`).
  const projectId = Constants.expoConfig?.extra?.eas?.projectId;
  const tokenResponse = await Notifications.getExpoPushTokenAsync(
    projectId ? { projectId } : undefined
  );
  const token = tokenResponse.data;

  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("default", {
      name: "default",
      importance: Notifications.AndroidImportance.MAX,
    });
  }

  try {
    await apiRequest("/push-tokens", {
      method: "POST",
      body: JSON.stringify({ token, barangay, platform: Platform.OS }),
    });
  } catch (error) {
    console.error("Failed to register push token with backend", error);
  }

  return token;
}