import React from "react";
<<<<<<< HEAD
import { View, Text } from "react-native";
=======
import { StyleSheet, Platform, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scale, verticalScale } from "react-native-size-matters";
import Leaderboard from "../../../components/community/lead";
>>>>>>> origin/feature/mobile

export default function Community() {
  const insets = useSafeAreaInsets();
  const tabBarHeight = Platform.OS === "ios" ? 20 : 80 - insets.bottom;

  return (
<<<<<<< HEAD
    <View className="flex-1 justify-center items-center bg-white">
      <Text className="text-3xl font-bold text-primary">
        Welcome to EcoChain
      </Text>
      <Text className="mt-2 text-lg text-gray-600">
        Community Screen
      </Text>
    </View>
  );
}
=======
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
        <Leaderboard tabBarHeight={tabBarHeight} bottomBackgroundColor="#E7EEF3" />
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
  decorLayer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 0,
  },
  content: {
    flex: 1,
    zIndex: 10,
    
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
>>>>>>> origin/feature/mobile
