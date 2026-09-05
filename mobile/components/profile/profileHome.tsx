import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scale, verticalScale } from "react-native-size-matters";

import { isProfileComplete } from "@/utils/profileVerification";

import ProfileBanner from "./profileBanner";
import ProfileBody from "./profileBody";
import ProfileLogout from "./profileLogout";
import { ProfileState, ProfileActions } from "@/hooks/useProfile";

type ProfileHomeProps = {
  state: ProfileState;
  actions: ProfileActions;
  name?: string;
  barangay?: string;
  avatarUri?: string;
  isVerified?: boolean;
  totalKg?: number;
  points?: number;
  isLoading?: boolean;
  error?: string | null;
  onRetry?: () => void;

  refreshing?: boolean;
  onRefresh?: () => void;

  onSignOut?: () => void;
  onAccountSettings?: () => void;
  onPrivacySecurity?: () => void;
  onNotifications?: () => void;
  onHelpSupport?: () => void;
  tabBarHeight?: number;
};

const GRADIENT_COLORS = [
  "#4B84C4",
  "#6EA4D7",
  "#9CC6EA",
  "#C8E0EE",
  "#E7EEF3",
] as const;
const GRADIENT_LOCATIONS = [0, 0.18, 0.35, 0.55, 1] as const;

export default function ProfileHome({
  state,
  actions,
  tabBarHeight = 0,
}: ProfileHomeProps) {
  const {
    profile,
    isLoading = false,
    error = null,
    refreshing = false,
  } = state;

  const computedIsVerified = isProfileComplete(profile);
  const { onRetry, onRefresh, onSignOut } =
    actions;
  const insets = useSafeAreaInsets();

  if (isLoading) {
    return (
      <LinearGradient
        colors={GRADIENT_COLORS}
        locations={GRADIENT_LOCATIONS}
        className="flex-1 items-center justify-center"
      >
        <ActivityIndicator size="large" color="#fff" />
      </LinearGradient>
    );
  }

  if (error) {
    return (
      <LinearGradient
        colors={GRADIENT_COLORS}
        locations={GRADIENT_LOCATIONS}
        className="flex-1 items-center justify-center"
      >
        <Text className="text-center text-white" style={styles.errorText}>{error}</Text>
        {onRetry && (
          <TouchableOpacity
            className="rounded-xl bg-white"
            style={{ paddingHorizontal: scale(24), paddingVertical: verticalScale(10) }}
            onPress={onRetry}
            accessibilityRole="button"
            accessibilityLabel="Try again loading profile"
            accessibilityHint="Retries loading your profile"
          >
            <Text className="font-bold text-[#4B84C4]">Try Again</Text>
          </TouchableOpacity>
        )}
      </LinearGradient>
    );
  }

  return (
    <LinearGradient
      colors={GRADIENT_COLORS}
      locations={GRADIENT_LOCATIONS}
      className="flex-1"
    >
      {/* Background Decorations */}
      <View pointerEvents="none" style={styles.backgroundShapes}>
        <View style={styles.highlight} />
        <View style={styles.circle1} />
        <View style={styles.circle2} />
        <View style={styles.circle3} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={["#6EA4D7"]}
            tintColor="#6EA4D7"
          />
        }
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: insets.top + verticalScale(10),
            zIndex: 1,
          },
        ]}
      >
        <ProfileBanner
          name={profile?.name}
          barangay={profile?.barangay}
          city={profile?.city}
          avatarUri={profile?.image}
          isVerified={computedIsVerified}
        />

        <ProfileBody

        />

        <ProfileLogout onSignOut={onSignOut} tabBarHeight={tabBarHeight} />
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  errorText: {
    fontSize: 15,
    marginBottom: verticalScale(16),
    paddingHorizontal: scale(24),
  },

  content: {
    paddingHorizontal: scale(20),
    paddingBottom: verticalScale(20),
  },

  backgroundShapes: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 0,
  },

  highlight: {
    position: "absolute",
    width: scale(420),
    height: verticalScale(120),
    top: -70,
    left: -70,
    borderRadius: scale(220),
    backgroundColor: "rgba(255,255,255,0.12)",
    transform: [{ rotate: "-12deg" }],
  },

  circle1: {
    position: "absolute",
    width: scale(260),
    height: scale(260),
    borderRadius: scale(130),
    backgroundColor: "rgba(255,255,255,0.10)",
    top: -90,
    right: -70,
  },

  circle2: {
    position: "absolute",
    width: scale(180),
    height: scale(180),
    borderRadius: scale(90),
    backgroundColor: "rgba(255,255,255,0.07)",
    bottom: -60,
    left: -40,
  },

  circle3: {
    position: "absolute",
    width: scale(120),
    height: scale(120),
    borderRadius: scale(60),
    backgroundColor: "rgba(255,255,255,0.12)",
    top: verticalScale(120),
    right: scale(110),
  },
});
