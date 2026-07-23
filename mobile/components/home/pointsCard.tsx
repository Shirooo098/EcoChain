import { useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { MaterialCommunityIcons, Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import {
  scale,
  verticalScale,
  moderateScale,
} from "react-native-size-matters";

export default function PointsCard() {
  const [showPoints, setShowPoints] = useState(true);

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.label}>Your eco points</Text>

        <TouchableOpacity onPress={() => setShowPoints(!showPoints)}>
          <Ionicons
  name={showPoints ? "eye-outline" : "eye-off-outline"}
  size={moderateScale(18, 0.3)}
  color="#6B7280"
/>
        </TouchableOpacity>
      </View>

      <View style={styles.pointsContainer}>
        <MaterialCommunityIcons
          name="recycle"
          size={moderateScale(40)}
          color="#2F5E92"
        />

        <View style={styles.pointsWrapper}>
          {/* TODO: Replace with Firebase eco points */}
          <Text style={showPoints ? styles.points : styles.hiddenPoints}>
            {showPoints ? "67.67" : "************"}
          </Text>
        </View>
      </View>

      <TouchableOpacity
        style={styles.button}
        onPress={() => router.push("/(tabs)/reward")}
      >
        <Text style={styles.buttonText}>Redeem points</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",

    borderRadius: moderateScale(16, 0.3),
    padding: moderateScale(14, 0.3),

    marginHorizontal: scale(16),
    marginTop: verticalScale(8),

    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.12,
    shadowRadius: moderateScale(5, 0.3),
    elevation: 5,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  label: {
    fontSize: moderateScale(15, 0.3),
    color: "#B3B3B3",
    fontWeight: "500",
  },

  pointsContainer: {
    flexDirection: "row",
    alignItems: "center",

    marginTop: verticalScale(6),
    marginBottom: verticalScale(12),
  },

  pointsWrapper: {
    height: verticalScale(55),

    justifyContent: "center",

    marginLeft: scale(10),

    flex: 1,
  },

  points: {
    fontSize: moderateScale(34, 0.3),

    fontWeight: "700",

    color: "#6EA4D7",

    marginLeft: scale(8),
  },

  hiddenPoints: {
    fontSize: moderateScale(18, 0.3),

    fontWeight: "700",

    color: "#6EA4D7",

    marginLeft: scale(8),

    includeFontPadding: false,
  },

  button: {
    backgroundColor: "#6EA4D7",

    height: verticalScale(44),

    borderRadius: moderateScale(12, 0.3),

    justifyContent: "center",

    alignItems: "center",
  },

  buttonText: {
    color: "#FFFFFF",
    fontSize: moderateScale(15, 0.3),
    fontWeight: "600",
  },
});