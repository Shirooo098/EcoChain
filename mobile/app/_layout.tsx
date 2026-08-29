import { View, Text } from "react-native";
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
import "../global.css";

type AccessState =
  | "REGISTRATION_REQUIRED"
  | "ACCOUNT_RESTRICTED"
  | "ROLE_NOT_ALLOWED"
  | "PHONE_VERIFICATION_REQUIRED"
  | "FULL_ACCESS"
  | undefined;

function getRedirectTarget({
  isAuthenticated,
  accessState,
  segments,
}: {
  isAuthenticated: boolean;
  accessState: AccessState;
  segments: string[];
}): string | null {
  const inAuthGroup = segments[0] === "(auth)";
  const inTabsGroup = segments[0] === "(tabs)";
  const authRoute = segments[1] ?? "";

  if (!isAuthenticated) {
    return inAuthGroup ? null : "/(auth)/login";
  }

  switch (accessState) {
    case "ACCOUNT_RESTRICTED":
    case "ROLE_NOT_ALLOWED":
      return inAuthGroup && authRoute === "login" ? null : "/(auth)/login";

    case "REGISTRATION_REQUIRED":
      return inAuthGroup && authRoute === "register" ? null : "/(auth)/register";

    case "PHONE_VERIFICATION_REQUIRED":
      return inAuthGroup && ["sign-up", "verify-registration"].includes(authRoute)
        ? null
        : "/(auth)/sign-up";

    case "FULL_ACCESS":
      return inTabsGroup ? null : "/(tabs)/home";

    default:
      return null;
  }
}

function AuthGate() {
  const { isAuthenticated, isLoading, access, accessLoading, accessError } = useAuth();
  const segments = useSegments();
  const router = useRouter();
  const rootNavigationState = useRootNavigationState();

  const isReady = rootNavigationState?.key != null;
  const isResolvingAccess = isAuthenticated && (accessLoading || accessError);

  useEffect(() => {
    if (isLoading || isResolvingAccess || !isReady) return;

    const target = getRedirectTarget({
      isAuthenticated,
      accessState: access?.state,
      segments,
    });

    if (target) router.replace(target as any);
  }, [access, isAuthenticated, isResolvingAccess, isLoading, isReady, segments, router]);

  if (isLoading || (isAuthenticated && accessLoading)) {
    return <AuthStatusScreen text="Loading..." />;
  }

  if (isAuthenticated && accessError) {
    return <AuthStatusScreen text="Unable to determine account access." />;
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}

function AuthStatusScreen({ text }: { text: string }) {
  return (
    <View className="items-center justify-center flex-1">
      <Text>{text}</Text>
    </View>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView className="flex-1">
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