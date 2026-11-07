import React, { useCallback } from "react";
import {
  StyleSheet,
  ScrollView,
  Platform,
  RefreshControl,
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scale, verticalScale } from "react-native-size-matters";

import Header from "../../../components/home/bannerHeader";
import { useProfile } from "@/hooks/useProfile";
import { useRewardsHistory } from "@/hooks/useRewardsHistory";
import { usePointsBalance } from "@/hooks/usePointsBalance";
import PointsCard from "../../../components/home/pointsCard";
import Analytics from "../../../components/home/analyticsCard";
import ImpactCard from "../../../components/home/impactCard";
import LocationCard from "../../../components/home/locationCard";
import RecentTransaction from "../../../components/home/recentTransaction";

export default function Home() {
  const router = useRouter();

  const { state, actions } = useProfile();
  const { profile, refreshing } = state;
  const { onRefresh } = actions;

  const { history, loading, refresh: refreshHistory } = useRewardsHistory();
  const { refresh: refreshBalance } = usePointsBalance();

  const insets = useSafeAreaInsets();

  // Same top padding as Rewards screen
  const topPadding = insets.top + verticalScale(10);

  const bottomPadding = Platform.OS === "ios" ? insets.bottom + 10 : 70;

  const handleRefresh = useCallback(async () => {
    await Promise.all([onRefresh(), refreshHistory(), refreshBalance()]);
  }, [onRefresh, refreshHistory, refreshBalance]);

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["#4B84C4", "#6EA4D7", "#9CC6EA", "#C8E0EE", "#E7EEF3"]}
        locations={[0, 0.18, 0.35, 0.55, 1]}
        style={styles.gradient}
      >
        {/* BACKGROUND DECORATIONS */}
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          <View style={styles.highlight} />
          <View style={styles.circle1} />
          <View style={styles.circle2} />
          <View style={styles.circle3} />
        </View>

        {/* SCROLLABLE CONTENT */}
        <ScrollView
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={["#6EA4D7"]}
              tintColor="#6EA4D7"
            />
          }
          contentContainerStyle={{
            // Matches Rewards screen
            paddingTop: topPadding,

            gap: verticalScale(8),
            paddingBottom: bottomPadding,
          }}
        >
          {/* HEADER */}
          {/* HEADER */}
          <Header
            userName={profile?.name}
            avatarUri={profile?.image ?? undefined}
            userId={profile?.id}
          />

          {/* ECO POINTS */}
          <PointsCard />

          {/* NEAREST DROP-OFF */}
          <LocationCard />

          {/* ANALYTICS */}
          <Analytics />

          {/* IMPACT */}
          <ImpactCard />

          {/* RECENT TRANSACTIONS */}
          <RecentTransaction
            history={history}
            loading={loading}
            onViewAll={() => router.push("./transaction-history")}
          />
        </ScrollView>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  gradient: {
    flex: 1,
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
