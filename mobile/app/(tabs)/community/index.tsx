import React, { useCallback, useEffect, useState } from "react";
import { StyleSheet, Platform, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scale, verticalScale } from "react-native-size-matters";
import Leaderboard from "../../../components/community/lead";
import { fetchLeaderboard, fetchMyRank } from "../../../lib/leaderboard";
import { LeaderboardUser } from "../../../types/community";
import { useProfile } from "@/hooks/useProfile";

const PAGE_SIZE = 50;

export default function Community() {
  const insets = useSafeAreaInsets();
  const tabBarHeight = Platform.OS === "ios" ? 20 : 80 - insets.bottom;

  const { state } = useProfile();
  const currentUserId = state.profile?.id;

  const [users, setUsers] = useState<LeaderboardUser[]>([]);
  const [pinnedUser, setPinnedUser] = useState<LeaderboardUser | undefined>();
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  const loadFirstPage = useCallback(async () => {
    setLoading(true);
    try {
      const [page, mine] = await Promise.all([
        fetchLeaderboard(0, PAGE_SIZE),
        currentUserId ? fetchMyRank().catch(() => undefined) : Promise.resolve(undefined),
      ]);
      setUsers(page.users);
      setHasMore(page.hasMore);
      setPinnedUser(mine);
    } catch (err) {
      console.error("Failed to load leaderboard:", err);
    } finally {
      setLoading(false);
    }
  }, [currentUserId]);

  useEffect(() => {
    loadFirstPage();
  }, [loadFirstPage]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await loadFirstPage();
    } finally {
      setRefreshing(false);
    }
  }, [loadFirstPage]);

  const handleEndReached = useCallback(async () => {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    try {
      const next = await fetchLeaderboard(users.length, PAGE_SIZE);
      setUsers((prev) => [...prev, ...next.users]);
      setHasMore(next.hasMore);
    } catch (err) {
      console.error("Failed to load more leaderboard rows:", err);
    } finally {
      setLoadingMore(false);
    }
  }, [users.length, loadingMore, hasMore]);

  return (
    <LinearGradient
      colors={["#4B84C4", "#6EA4D7", "#9CC6EA", "#C8E0EE", "#E7EEF3"]}
      locations={[0, 0.18, 0.35, 0.55, 1]}
      style={styles.gradient}
    >
      <View pointerEvents="none" style={styles.decorLayer}>
        <View style={styles.highlight} />
        <View style={styles.circle1} />
        <View style={styles.circle2} />
        <View style={styles.circle3} />
      </View>

      <View style={[styles.content, { paddingTop: verticalScale(35), paddingBottom: verticalScale(10) }]}>
        <Leaderboard
          data={users}
          currentUserId={currentUserId}
          pinnedUser={pinnedUser}
          loading={loading}
          refreshing={refreshing}
          onRefresh={handleRefresh}
          onEndReached={handleEndReached}
          loadingMore={loadingMore}
          hasMore={hasMore}
          tabBarHeight={tabBarHeight}
          bottomBackgroundColor="#E7EEF3"
        />
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  decorLayer: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, zIndex: 0 },
  content: { flex: 1, zIndex: 10 },
  highlight: {
    position: "absolute", width: scale(420), height: verticalScale(120),
    top: -70, left: -70, borderRadius: scale(220),
    backgroundColor: "rgba(255,255,255,0.12)", transform: [{ rotate: "-12deg" }],
  },
  circle1: {
    position: "absolute", width: scale(260), height: scale(260), borderRadius: scale(130),
    backgroundColor: "rgba(255,255,255,0.10)", top: -90, right: -70,
  },
  circle2: {
    position: "absolute", width: scale(180), height: scale(180), borderRadius: scale(90),
    backgroundColor: "rgba(255,255,255,0.07)", bottom: -60, left: -40,
  },
  circle3: {
    position: "absolute", width: scale(120), height: scale(120), borderRadius: scale(60),
    backgroundColor: "rgba(255,255,255,0.12)", top: verticalScale(120), right: scale(110),
  },
});