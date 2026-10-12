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
  tabBarHeight?: number;
};

const BG = "#EAF0F8";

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
  const { onRetry, onRefresh, onSignOut } = actions;
  const insets = useSafeAreaInsets();

  if (isLoading) {
    return (
      <View style={[styles.root, styles.center]}>
        <ActivityIndicator size="large" color="#4B84C4" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.root, styles.center]}>
        <Text style={styles.errorText}>{error}</Text>
        {onRetry && (
          <TouchableOpacity
            style={styles.retryBtn}
            onPress={onRetry}
            accessibilityRole="button"
            accessibilityLabel="Try again loading profile"
            accessibilityHint="Retries loading your profile"
          >
            <Text style={styles.retryText}>Try Again</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={["#4B84C4"]}
            tintColor="#4B84C4"
          />
        }
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + verticalScale(10) },
        ]}
      >
        <ProfileBanner
          name={profile?.name}
          barangay={profile?.barangay}
          city={profile?.city}
          avatarUri={profile?.image}
          isVerified={computedIsVerified}
        />

        <ProfileBody />

        <ProfileLogout onSignOut={onSignOut} tabBarHeight={tabBarHeight} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: BG },
  center: { alignItems: "center", justifyContent: "center" },

  content: {
    paddingHorizontal: scale(16),
    paddingBottom: verticalScale(20),
  },

  errorText: {
    fontSize: 15,
    textAlign: "center",
    color: "#1A2230",
    marginBottom: verticalScale(16),
    paddingHorizontal: scale(24),
  },
  retryBtn: {
    backgroundColor: "#141D2B",
    borderRadius: 999,
    paddingHorizontal: scale(24),
    paddingVertical: verticalScale(10),
  },
  retryText: { color: "#FFFFFF", fontWeight: "700" },
});