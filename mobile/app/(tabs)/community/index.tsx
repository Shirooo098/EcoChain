import React from "react";
import { StyleSheet, Platform, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";

import Leaderboard from "../../../components/community/lead";

export default function Community() {
  const insets = useSafeAreaInsets();

  // This used to be paddingBottom on the outer ScrollView. Now it's the
  // height of *just your bottom tab bar* (i.e. everything below the phone's
  // own safe area), because Leaderboard already adds insets.bottom itself
  // internally. Passing the full old value here would double up the gap.
  const tabBarHeight = Platform.OS === "ios" ? 20 : 80 - insets.bottom;

  return (
    <LinearGradient
      colors={["#4B84C4", "#6EA4D7", "#9CC6EA", "#C8E0EE", "#E7EEF3"]}
      locations={[0, 0.18, 0.35, 0.55, 1]}
      style={styles.container}
    >
      {/* Background Decorations */}
      <View pointerEvents="none" style={styles.backgroundShapes}>
        <View style={styles.highlight} />
        <View style={styles.circle1} />
        <View style={styles.circle2} />
        <View style={styles.circle3} />
      </View>

      {/* No ScrollView here — Leaderboard's own FlatList handles scrolling.
          Nesting a VirtualizedList inside a plain ScrollView breaks
          windowing and is what caused the pinned "You" row to misbehave. */}
      <View style={[styles.content, { zIndex: 1 }]}>
        <Leaderboard tabBarHeight={tabBarHeight} bottomBackgroundColor="#E7EEF3" />
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  content: {
    flex: 1,
    paddingTop: verticalScale(35),
  },

  header: {
    marginHorizontal: scale(16),
    marginBottom: verticalScale(8),
  },

  title: {
    fontSize: moderateScale(28),
    fontFamily: "Inter_700Bold",
    color: "#1D1D1D",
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