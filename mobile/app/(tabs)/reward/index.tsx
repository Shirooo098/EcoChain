import { StyleSheet, ScrollView, Platform, Text } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import PointsCard from "../../../components/home/pointsCard";
import RewardGrid from "../../../components/reward/rewardGrid";

export default function Reward() {
  const insets = useSafeAreaInsets();

  const bottomPadding =
    Platform.OS === "ios"
      ? insets.bottom + 20
      : 80;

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
        <Text style={styles.title}>Rewards</Text>

        <PointsCard
          title="Available Balance"
          showButton={false}
        />

        <RewardGrid />
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  content: {
    paddingTop: 40,
    gap: 16,
  },

  title: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    color: "#000",
    marginHorizontal: 16,
  },
});