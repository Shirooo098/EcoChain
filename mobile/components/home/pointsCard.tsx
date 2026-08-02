import { View, Text, StyleSheet, Pressable } from "react-native";
import { MaterialCommunityIcons, Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import { usePointsBalance } from "../../hooks/usePointsBalance";

export interface PointsCardProps {
  showButton?: boolean;
  title?: string;
  // Optional override — if you don't pass this, PointsCard reads the
  // balance from the shared usePointsBalance() hook so it always
  // matches what the reward screen shows. Once the backend is ready,
  // usePointsBalance() is the only place that needs to change.
  points?: number;
}

export default function PointsCard({
  showButton = true,
  title = "Total Eco Points",
  points,
}: PointsCardProps) {
  const { balance } = usePointsBalance();
  const displayPoints = points ?? balance;

  const formattedPoints = displayPoints.toLocaleString(undefined, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });

  return (
    <View style={styles.card}>
      {/* Decorative background circles */}
      <View style={styles.circleOuter} pointerEvents="none" />
      <View style={styles.circleInner} pointerEvents="none" />
      <View style={styles.circleBottom} pointerEvents="none" />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.label}>{title}</Text>
      </View>

      {/* Points Section */}
      <View style={styles.pointsContainer}>
        <View style={styles.iconContainer}>
          <MaterialCommunityIcons
            name="recycle"
            size={moderateScale(28)}
            color="#FFFFFF"
          />
        </View>

        <Text
          style={styles.points}
          maxFontSizeMultiplier={1.3}
          accessibilityLabel={`${formattedPoints} points`}
        >
          {formattedPoints}
          <Text style={styles.pointsUnit}> pts</Text>
        </Text>
      </View>

      {/* Button */}
      {showButton && (
        <Pressable
          onPress={() => router.push("/(tabs)/reward")}
          style={({ pressed }) => [
            styles.button,
            pressed && styles.buttonPressed,
            pressed && {
              transform: [{ scale: 0.98 }],
            },
          ]}
        >
          {({ pressed }) => (
            <View style={styles.buttonContent}>
              <Text
                style={[styles.buttonText, pressed && styles.buttonTextPressed]}
              >
                Explore rewards
              </Text>

              <Ionicons
                name="open-outline"
                size={moderateScale(18)}
                color={pressed ? "#6EA4D7" : "#FFFFFF"}
                style={styles.buttonIcon}
              />
            </View>
          )}
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#3a8cda",
    borderRadius: moderateScale(12),

    padding: moderateScale(16),
    paddingBottom: moderateScale(1),

    marginHorizontal: scale(16),
    marginTop: verticalScale(8),

    // iOS shadow
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.25,
    shadowRadius: moderateScale(12),

    // Android shadow
    elevation: 10,
  },

  circleOuter: {
    position: "absolute",
    top: verticalScale(-40),
    right: scale(-40),
    width: scale(160),
    height: scale(160),
    borderRadius: scale(80),
    backgroundColor: "rgba(255,255,255,0.06)",
  },

  circleInner: {
    position: "absolute",
    top: verticalScale(-10),
    right: scale(-10),
    width: scale(100),
    height: scale(100),
    borderRadius: scale(50),
    backgroundColor: "rgba(255,255,255,0.08)",
  },

  circleBottom: {
    position: "absolute",
    bottom: verticalScale(-60),
    left: scale(-30),
    width: scale(140),
    height: scale(140),
    borderRadius: scale(70),
    backgroundColor: "rgba(255,255,255,0.05)",
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  label: {
    fontSize: moderateScale(16),
    color: "#eee7e7",
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 1,
  },

  pointsContainer: {
    flexDirection: "row",
    alignItems: "center",

    marginTop: verticalScale(12),
    marginBottom: verticalScale(10),
  },

  iconContainer: {
    width: scale(42),
    height: scale(42),
    borderRadius: scale(14),

    backgroundColor: "rgba(255,255,255,0.18)",

    justifyContent: "center",
    alignItems: "center",

    marginRight: scale(14),
  },

  points: {
    fontSize: moderateScale(38),
    color: "#FFFFFF",
    fontFamily: "Inter_800ExtraBold",
  },

  pointsUnit: {
    fontSize: moderateScale(18),
    color: "rgba(255,255,255,0.85)",
    fontFamily: "Inter_600SemiBold",
  },

  button: {
    marginTop: verticalScale(6),

    marginHorizontal: -moderateScale(16),
    marginBottom: -moderateScale(4),

    paddingHorizontal: moderateScale(16),
    paddingVertical: verticalScale(12),

    borderBottomLeftRadius: moderateScale(12),
    borderBottomRightRadius: moderateScale(12),

    backgroundColor: "transparent",
  },

  buttonContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
    paddingLeft: scale(4),
  },

  buttonText: {
    color: "#eee7e7",
    fontSize: moderateScale(14),
    fontFamily: "Inter_600SemiBold",
    marginBottom: moderateScale(15),
  },

  buttonTextPressed: {
    color: "#6EA4D7",
  },

  buttonIcon: {
    marginLeft: scale(6),
    color: "#eee7e7",
     marginBottom: moderateScale(15),
  },

  buttonPressed: {
    backgroundColor: "#F8FBFF",

    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: moderateScale(90),

    elevation: 8,
  },
});
