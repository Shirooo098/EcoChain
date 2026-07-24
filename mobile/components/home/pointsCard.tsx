import { useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { MaterialCommunityIcons, Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import {
  scale,
  verticalScale,
  moderateScale,
} from "react-native-size-matters";
import { usePointsBalance } from "../../hooks/usePointsBalance";

type PointsCardProps = {
  showButton?: boolean;
  title?: string;
  // Optional override — if you don't pass this, PointsCard reads the
  // balance from the shared usePointsBalance() hook so it always
  // matches what the reward screen shows. Once the backend is ready,
  // usePointsBalance() is the only place that needs to change.
  points?: number;
};

export default function PointsCard({
  showButton = true,
  title = "Total Eco Points",
  points,
}: PointsCardProps) {
  const { balance } = usePointsBalance();
  const displayPoints = points ?? balance;
  const [showPoints, setShowPoints] = useState(true);

  const formattedPoints = displayPoints.toLocaleString(undefined, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });

  return (
    <View style={styles.card}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.label}>{title}</Text>

        <TouchableOpacity
          onPress={() => setShowPoints(!showPoints)}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityRole="button"
          accessibilityLabel={
            showPoints ? "Hide points balance" : "Show points balance"
          }
        >
          <Ionicons
            name={showPoints ? "eye-outline" : "eye-off-outline"}
            size={moderateScale(20)}
            color="#6B7280"
          />
        </TouchableOpacity>
      </View>

      {/* Points Section */}
      <View style={styles.pointsContainer}>
        <View style={styles.iconContainer}>
          <MaterialCommunityIcons
            name="recycle"
            size={moderateScale(28)}
            color="#2F5E92"
          />
        </View>

        <View style={styles.pointsWrapper}>
          {showPoints ? (
            <Text
              style={styles.points}
              maxFontSizeMultiplier={1.3}
              accessibilityLabel={`${formattedPoints} points`}
            >
              {formattedPoints}
              <Text style={styles.pointsUnit}> pts</Text>
            </Text>
          ) : (
            <Text
              style={styles.hiddenPoints}
              accessibilityLabel="Points hidden"
            >
              ************
            </Text>
          )}

          <Text style={styles.subtitle} maxFontSizeMultiplier={1.6}>
            Earn rewards by recycling
          </Text>
        </View>
      </View>

      {/* Button */}
      {showButton && (
        <TouchableOpacity
          style={styles.button}
          onPress={() => router.push("/(tabs)/reward")}
          accessibilityRole="button"
          accessibilityLabel="Redeem points"
        >
          <Text style={styles.buttonText} maxFontSizeMultiplier={1.3}>
            Redeem Points
          </Text>

          <Ionicons
            name="arrow-forward"
            size={moderateScale(18)}
            color="#FFFFFF"
            style={{ marginLeft: 6 }}
          />
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",

    borderRadius: moderateScale(18),
    padding: moderateScale(16),

    marginHorizontal: scale(16),
    marginTop: verticalScale(8),

    borderWidth: 1,
    borderColor: "#EDF2F7",

    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.08,
    shadowRadius: moderateScale(6),

    elevation: 4,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  label: {
    fontSize: moderateScale(15),
    color: "#8B9098",
    fontFamily: "Inter_600SemiBold",
  },

  pointsContainer: {
    flexDirection: "row",
    alignItems: "center",

    marginTop: verticalScale(10),
    marginBottom: verticalScale(14),
  },

  iconContainer: {
    width: scale(48),
    height: scale(48),
    borderRadius: scale(24),

    backgroundColor: "#EAF4FF",

    justifyContent: "center",
    alignItems: "center",
  },

  pointsWrapper: {
    flex: 1,
    marginLeft: scale(12),
  },

  points: {
    fontSize: moderateScale(30),
    color: "#2F5E92",
    fontFamily: "Inter_800ExtraBold",
  },

  pointsUnit: {
    fontSize: moderateScale(14),
    color: "#6EA4D7",
    fontFamily: "Inter_600SemiBold",
  },

  subtitle: {
    marginTop: verticalScale(1),
    fontSize: moderateScale(11),
    color: "#8B9098",
    fontFamily: "Inter_400Regular",
  },

  button: {
    height: verticalScale(42),

    backgroundColor: "#6EA4D7",

    borderRadius: moderateScale(12),

    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },

  buttonText: {
    color: "#FFFFFF",
    fontSize: moderateScale(14),
    fontFamily: "Inter_600SemiBold",
  },

  hiddenPoints: {
    fontSize: moderateScale(20),
    color: "#2F5E92",
    fontFamily: "Inter_700Bold",
    includeFontPadding: false,
  },
});