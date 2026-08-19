import { View } from "react-native";
import {
  Stack,
  useRouter,
  useSegments,
  useRootNavigationState,
} from "expo-router";
import { useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { BottomSheetModalProvider } from "@gorhom/bottom-sheet";
import { QueryClientProvider } from "@tanstack/react-query";

import { queryClient } from "@/lib/query-client";
import { AuthProvider } from "@/context/auth-context";
import { useAuth } from "@/hooks/use-auth";

import { usePushNotifications } from "@/hooks/usePushNotifications";

function AuthGate() {
  const { isAuthenticated, isLoading } = useAuth();
  const segments = useSegments();
  const router = useRouter();
  const rootNavigationState = useRootNavigationState();

  useEffect(() => {
    console.log(
      "segments:",
      segments,
      "isAuthenticated:",
      isAuthenticated,
      "isLoading:",
      isLoading,
      "navigationReady:",
      !!rootNavigationState?.key,
    );

    // Wait for authentication to finish loading
    if (isLoading) return;

    // Wait until the Root Layout navigator has mounted
    if (!rootNavigationState?.key) return;

    const inAuthGroup = segments[0] === "(auth)";
    const inTabsGroup = segments[0] === "(tabs)";

    if (!isAuthenticated && !inAuthGroup) {
      router.replace("/(auth)/login");
    } else if (isAuthenticated && !inTabsGroup) {
      router.replace("/(tabs)/home");
    }
  }, [isAuthenticated, isLoading, segments, router, rootNavigationState?.key]);

  if (isLoading) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        Loading...
      </View>
    );
  }

  return (
    <>
      {isAuthenticated && <PushNotificationsSetup />}
      <Stack screenOptions={{ headerShown: false }} />
    </>
  );
}

// Only mounts once the user is authenticated, so push token registration
// always has a valid auth token to attach to the API request.
// TODO: if useAuth() exposes the logged-in user's barangay, pass it here
// so "Specific Barangay" announcements can target this device correctly:
//   usePushNotifications(user?.barangay)
function PushNotificationsSetup() {
  usePushNotifications();
  return null;
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <BottomSheetModalProvider>
            <AuthGate />
          </BottomSheetModalProvider>
        </AuthProvider>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}