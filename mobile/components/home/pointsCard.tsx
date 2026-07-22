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
            size={moderateScale(20)}
            color="#6B7280"
          />
        </TouchableOpacity>
      </View>

      <View style={styles.pointsContainer}>
        <MaterialCommunityIcons
          name="recycle"
          size={moderateScale(42)}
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

    borderRadius: moderateScale(20),

    padding: moderateScale(20),

    marginHorizontal: scale(16),

    marginTop: verticalScale(10),

    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: moderateScale(6),
    elevation: 6,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  label: {
    fontSize: moderateScale(18),
    color: "#B3B3B3",
    fontWeight: "500",
  },

  pointsContainer: {
    flexDirection: "row",
    alignItems: "center",

    marginTop: verticalScale(10),
    marginBottom: verticalScale(22),
  },

  pointsWrapper: {
    height: verticalScale(70),

    justifyContent: "center",

    marginLeft: scale(12),

    flex: 1,
  },

  points: {
    fontSize: moderateScale(50),

    fontWeight: "700",

    color: "#6EA4D7",

    marginLeft: scale(12),
  },

  hiddenPoints: {
    fontSize: moderateScale(24),

    fontWeight: "700",

    color: "#6EA4D7",

    marginLeft: scale(12),

    includeFontPadding: false,
  },

  button: {
    backgroundColor: "#6EA4D7",

    height: verticalScale(50),

    borderRadius: moderateScale(25),

    justifyContent: "center",

    alignItems: "center",
  },

  buttonText: {
    color: "#FFFFFF",

    fontSize: moderateScale(18),

    fontWeight: "600",
  },
});