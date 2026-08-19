// Save this as mobile/lib/push-notifications.ts
//
// Before this works, install the needed packages from your mobile folder:
//   npx expo install expo-notifications expo-device expo-constants

import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import Constants from "expo-constants";
import { Platform } from "react-native";

import { apiRequest } from "./client";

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

/**
 * Requests permission, grabs this device's Expo push token, and registers
 * it with your backend. Call this once after the user logs in (so you have
 * a valid auth token for apiRequest to attach).
 *
 * @param barangay - pass the logged-in user's barangay if you have it, so
 *   "Specific Barangay" announcements can target them correctly.
 */
export async function registerForPushNotificationsAsync(barangay?: string | null) {
  if (!Device.isDevice) {
    console.warn("Push notifications require a physical device (not a simulator).");
    return null;
  }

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
