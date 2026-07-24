import React, { useState } from "react";
import {
  StyleSheet,
  ScrollView,
  Platform,
  RefreshControl,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Header from "../../../components/home/bannerHeader";
import PointsCard from "../../../components/home/pointsCard";
import Analytics from "../../../components/home/analyticsCard";
import ImpactCard from "../../../components/home/impactCard";
import LocationCard from "../../../components/home/locationCard";
import RecentTransaction from "../../../components/home/recentTransaction";

export default function Home() {
  const insets = useSafeAreaInsets();

  const [refreshing, setRefreshing] = useState(false);

  const bottomPadding =
    Platform.OS === "ios"
      ? insets.bottom
      : 110;

  const onRefresh = async () => {
    setRefreshing(true);

    try {
      // TODO: Refresh your data here.
      // Example:
      // await fetchPoints();
      // await fetchAnalytics();
      // await fetchTransactions();

      // Simulate loading
      await new Promise((resolve) => setTimeout(resolve, 1500));
    } catch (error) {
      console.log("Refresh error:", error);
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <LinearGradient
      colors={["#C8E0EE", "#E7EEF3"]}
      locations={[0.1, 0.95]}
      style={styles.container}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={["#6EA4D7"]} // Android
            tintColor="#6EA4D7" // iOS
          />
        }
        contentContainerStyle={[
          styles.content,
          {
            paddingBottom: bottomPadding,
          },
        ]}
      >
        <Header />

        <PointsCard />

        <Analytics />

        <ImpactCard />

        <LocationCard />

        <RecentTransaction />
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  content: {
    gap: 0,
  },
});