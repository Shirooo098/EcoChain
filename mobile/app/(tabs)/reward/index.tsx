import { StyleSheet, ScrollView, Platform, Text } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import PointsCard from "../../../components/home/pointsCard";

export default function Reward() {
  const insets = useSafeAreaInsets();

  const bottomPadding =
    Platform.OS === "ios"
      ? insets.bottom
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
       
        <Text style={styles.title}>Rewards</Text>

        {/* Eco Points Card */}
        <PointsCard showButton={false} />

        {/* Add your reward cards below */}
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  content: {
    paddingTop: 60,
    gap: 16,
  },

  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "#2F5E92",
    marginHorizontal: 16,
    marginBottom: 4,
  },
});