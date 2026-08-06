import React from "react";
<<<<<<< HEAD
import { View, Text } from "react-native";
=======
import {
  StyleSheet,
  ScrollView,
  Platform,
  RefreshControl,
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  scale,
  verticalScale,
} from "react-native-size-matters";

import Header from "../../../components/home/bannerHeader";
import { useProfile } from "@/hooks/useProfile";
import PointsCard from "../../../components/home/pointsCard";
import Analytics from "../../../components/home/analyticsCard";
import ImpactCard from "../../../components/home/impactCard";
import LocationCard from "../../../components/home/locationCard";
import RecentTransaction from "../../../components/home/recentTransaction";
>>>>>>> origin/feature/mobile

export default function Home() {
  const { state, actions } = useProfile();
  const { profile, refreshing } = state;
  const { onRefresh } = actions;

  const insets = useSafeAreaInsets();

  const bottomPadding =
    Platform.OS === "ios" ? insets.bottom + 20 : 110;

  return (
<<<<<<< HEAD
    <View className="flex-1 justify-center items-center bg-white">
      <Text className="text-3xl font-bold text-primary">
        Welcome to EcoChain
      </Text>
      <Text className="mt-2 text-lg text-gray-600">
        Home Screen
      </Text>
    </View>
  );
}
=======
    <View className="flex-1">
      <LinearGradient
        colors={[
          "#4B84C4",
          "#6EA4D7",
          "#9CC6EA",
          "#C8E0EE",
          "#E7EEF3",
        ]}
        locations={[0, 0.18, 0.35, 0.55, 1]}
        className="flex-1"
      >
        <View style={styles.highlight} />
        <View style={styles.circle1} />
        <View style={styles.circle2} />
        <View style={styles.circle3} />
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
          contentContainerStyle={{
            paddingTop: verticalScale(6),
            gap: verticalScale(8),
            paddingBottom: bottomPadding,
          }}
        >
          <Header
            userName={profile?.name}
            avatarUri={profile?.image ?? undefined}
          />
          <PointsCard />
          <LocationCard />
          <Analytics />
          <ImpactCard />
          <RecentTransaction />
        </ScrollView>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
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
>>>>>>> origin/feature/mobile
