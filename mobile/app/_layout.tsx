import { View, Text, Animated, Easing, StyleSheet, useWindowDimensions } from "react-native";
import {
  Stack,
  useRouter,
  useSegments,
  useRootNavigationState,
} from "expo-router";
import { useEffect, useRef, useState } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { BottomSheetModalProvider } from "@gorhom/bottom-sheet";
import { QueryClientProvider } from "@tanstack/react-query";

import { queryClient } from "@/lib/query-client";
import { AuthProvider } from "@/context/auth-context";
import { useAuth } from "@/hooks/use-auth";
import { AuthTransitionProvider } from "@/context/auth-transition-context";

import { usePushNotifications } from "@/hooks/usePushNotifications";
import { useAnnouncementNotifications } from "@/hooks/useAnnouncementNotifications"; // NEW
import WelcomeScreen from "@/components/welcome/WelcomeScreen";

type PendingRoute = "/(auth)/login" | "/(auth)/sign-up" | null;

function AuthGate({
  pendingRoute,
  onPendingRouteHandled,
}: {
  pendingRoute: PendingRoute;
  onPendingRouteHandled: () => void;
}) {
  const { isAuthenticated, isLoading } = useAuth();
  const segments = useSegments();
  const router = useRouter();
  const rootNavigationState = useRootNavigationState();

  // Tracks which pendingRoute we last navigated to via router.replace, so
  // we can suppress the generic auth-redirect logic just long enough for
  // `segments` to catch up (avoiding a race where stale segments would
  // bounce us right back). Once segments confirm we've landed, this
  // clears itself so the generic logic resumes normally — unlike a plain
  // boolean flag, this doesn't permanently disable future redirects.
  const handledPendingRouteRef = useRef<PendingRoute>(null);

  useEffect(() => {
    if (isLoading) return;
    if (!rootNavigationState?.key) return;

    if (pendingRoute && handledPendingRouteRef.current !== pendingRoute) {
      handledPendingRouteRef.current = pendingRoute;
      router.replace(pendingRoute);
      onPendingRouteHandled();
      return;
    }

    if (handledPendingRouteRef.current) {
      const targetSegment = handledPendingRouteRef.current
        .replace(/^\//, "")
        .split("/")[0]; // e.g. "(auth)"

      if (segments[0] !== targetSegment) {
        // Navigation hasn't caught up yet — wait for the next render
        // instead of falling through to the generic logic with stale
        // segments.
        return;
      }

      // Segments now reflect the pending route — clear so the generic
      // auth-state logic below can run normally from here on.
      handledPendingRouteRef.current = null;
    }

    const inAuthGroup = segments[0] === "(auth)";
    const inTabsGroup = segments[0] === "(tabs)";

    if (!isAuthenticated && !inAuthGroup) {
      router.replace("/(auth)/login");
    } else if (isAuthenticated && !inTabsGroup) {
      router.replace("/(tabs)/home");
    }
  }, [
    isAuthenticated,
    isLoading,
    segments,
    router,
    rootNavigationState?.key,
    pendingRoute,
    onPendingRouteHandled,
  ]);

  if (isLoading) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#fff" }}>
        <Text>Loading...</Text>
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

function PushNotificationsSetup() {
  usePushNotifications();
  useAnnouncementNotifications(); // NEW
  return null;
}

const TRANSITION_DURATION = 420;

export default function RootLayout() {
  const { height: screenHeight } = useWindowDimensions();

  // Whether the welcome overlay is mounted at all.
  const [showWelcome, setShowWelcome] = useState(true);
  // Whether the auth Stack has been mounted.
  const [authGateActive, setAuthGateActive] = useState(false);
  const [pendingRoute, setPendingRoute] = useState<PendingRoute>(null);

  // Welcome screen: slides up partway and fades as it's covered.
  const welcomeY = useRef(new Animated.Value(0)).current;
  const welcomeOpacity = useRef(new Animated.Value(1)).current;
  // Auth stack: starts just below the bottom edge, slides up to fill the screen.
  const authY = useRef(new Animated.Value(screenHeight)).current;

  const goToAuth = (route: PendingRoute) => {
    setPendingRoute(route);
    setAuthGateActive(true);

    Animated.parallel([
      Animated.timing(welcomeY, {
        toValue: -screenHeight * 0.35,
        duration: TRANSITION_DURATION,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(welcomeOpacity, {
        toValue: 0,
        duration: TRANSITION_DURATION - 100,
        delay: 60,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(authY, {
        toValue: 0,
        duration: TRANSITION_DURATION,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start(() => {
      setShowWelcome(false);
    });
  };

  // Reverses the transition: brings the welcome screen back into view and
  // slides the auth stack back down off-screen, then unmounts the auth
  // stack entirely so its next mount (and pendingRoute effect) starts clean.
  const goBackToWelcome = () => {
    setShowWelcome(true);

    Animated.parallel([
      Animated.timing(welcomeY, {
        toValue: 0,
        duration: TRANSITION_DURATION,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(welcomeOpacity, {
        toValue: 1,
        duration: TRANSITION_DURATION,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(authY, {
        toValue: screenHeight,
        duration: TRANSITION_DURATION,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start(() => {
      setAuthGateActive(false);
      setPendingRoute(null);
    });
  };

  const handleSignIn = () => goToAuth("/(auth)/login");
  const handleCreateAccount = () => goToAuth("/(auth)/sign-up");

  // Auth layer only accepts touches once it has fully finished sliding in.
  const authInteractive = authGateActive && !showWelcome;
  // Welcome layer only accepts touches once it has fully finished sliding
  // back down (i.e. not mid-transition, not currently covered).
  const welcomeInteractive = showWelcome && !authGateActive;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <AuthTransitionProvider value={{ goBackToWelcome }}>
            <BottomSheetModalProvider>
              <View style={{ flex: 1, backgroundColor: "#fff" }}>
                {authGateActive && (
                  <Animated.View
                    style={[StyleSheet.absoluteFill, { transform: [{ translateY: authY }] }]}
                    pointerEvents={authInteractive ? "auto" : "none"}
                  >
                    <AuthGate
                      pendingRoute={pendingRoute}
                      onPendingRouteHandled={() => setPendingRoute(null)}
                    />
                  </Animated.View>
                )}

                {showWelcome && (
                  <Animated.View
                    style={[
                      StyleSheet.absoluteFill,
                      { transform: [{ translateY: welcomeY }], opacity: welcomeOpacity },
                    ]}
                    pointerEvents={welcomeInteractive ? "auto" : "none"}
                  >
                    <WelcomeScreen
                      onSignIn={handleSignIn}
                      onCreateAccount={handleCreateAccount}
                    />
                  </Animated.View>
                )}
              </View>
            </BottomSheetModalProvider>
          </AuthTransitionProvider>
        </AuthProvider>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}