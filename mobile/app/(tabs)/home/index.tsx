import { StyleSheet, ScrollView, Platform } from "react-native";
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

  const bottomPadding = Platform.OS === "ios"
    ? 0 + insets.bottom
    : 110;

  return (
    <LinearGradient
      colors={["#C8E0EE", "#E7EEF3"]}
      locations={[0.1, 0.95]}
      style={styles.container}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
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