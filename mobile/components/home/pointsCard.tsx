
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
} from "react-native";
import {
  MaterialCommunityIcons,
  Ionicons,
} from "@expo/vector-icons";
import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import {
  scale,
  verticalScale,
  moderateScale,
} from "react-native-size-matters";
import { usePointsBalance } from "../../hooks/usePointsBalance";

export interface PointsCardProps {
  showButton?: boolean;
  title?: string;
  points?: number;
}

export default function PointsCard({
  showButton = true,
  title = "Total Eco Points",
  points,
}: PointsCardProps) {
  const { balance } = usePointsBalance();

  const displayPoints = points ?? balance;

  const formattedPoints = displayPoints.toLocaleString(
    undefined,
    {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }
  );

  return (
    <View style={styles.cardWrapper}>
      <LinearGradient
        colors={["#2467A5", "#398DD2", "#64B0E8"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.card}
      >
        {/* Decorative circles */}
        <View
          pointerEvents="none"
          style={styles.circleOuter}
        />
        <View
          pointerEvents="none"
          style={styles.circleInner}
        />
        <View
          pointerEvents="none"
          style={styles.circleBottom}
        />

        {/* CARD HEADER */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <View style={styles.headerIcon}>
              <MaterialCommunityIcons
                name="leaf"
                size={moderateScale(19)}
                color="#FFFFFF"
              />
            </View>

            <View style={styles.headerText}>
              <Text style={styles.label}>
                {title}
              </Text>

              <Text style={styles.subtitle}>
                Your green rewards balance
              </Text>
            </View>
          </View>

          <View style={styles.ecoBadge}>
            <MaterialCommunityIcons
              name="recycle"
              size={moderateScale(18)}
              color="#FFFFFF"
            />
          </View>
        </View>

        {/* POINTS BALANCE */}
        <View style={styles.balanceSection}>
          <Text style={styles.balanceCaption}>
            AVAILABLE POINTS
          </Text>

          <View style={styles.pointsRow}>
            <Text
              style={styles.points}
              maxFontSizeMultiplier={1.3}
              numberOfLines={1}
              adjustsFontSizeToFit
              accessibilityLabel={`${formattedPoints} points`}
            >
              {formattedPoints}
            </Text>

            <Text style={styles.pointsUnit}>
              pts
            </Text>
          </View>
        </View>

        {/* BOTTOM SECTION */}
        <View style={styles.footer}>
          <View style={styles.footerInfo}>
            <Ionicons
              name="sparkles-outline"
              size={moderateScale(15)}
              color="#EAF5FF"
            />

            <Text style={styles.footerText}>
              Make every point count
            </Text>
          </View>

          
{showButton && (
  <Pressable
    onPress={() => router.push("/(tabs)/reward")}
    accessibilityRole="button"
    accessibilityLabel="Explore rewards"
    style={({ pressed }) => [
      styles.button,
      pressed && styles.buttonPressed,
    ]}
  >
    <View style={styles.buttonContent}>
      <Text
        style={styles.buttonText}
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.85}
      >
        Explore
      </Text>

      <Ionicons
        name="arrow-forward"
        size={moderateScale(15)}
        color="#FFF"
      />
    </View>
  </Pressable>
)}

        </View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  cardWrapper: {
    marginHorizontal: scale(16),
    marginTop: verticalScale(8),

    borderRadius: moderateScale(20),

    shadowColor: "#174E80",
    shadowOffset: {
      width: 0,
      height: 7,
    },
    shadowOpacity: 0.18,
    shadowRadius: 14,

    elevation: 6,
    backgroundColor: "#398DD2",
  },

card: {
  borderRadius: moderateScale(18),
  paddingHorizontal: scale(18),
  paddingTop: verticalScale(16),
  paddingBottom: verticalScale(12),
  overflow: "hidden",
},

  circleOuter: {
    position: "absolute",
    width: scale(210),
    height: scale(210),
    borderRadius: scale(105),

    top: verticalScale(-110),
    right: scale(-75),

    backgroundColor: "rgba(255,255,255,0.07)",
  },

  circleInner: {
    position: "absolute",
    width: scale(145),
    height: scale(145),
    borderRadius: scale(73),

    top: verticalScale(-45),
    right: scale(-25),

    backgroundColor: "rgba(255,255,255,0.06)",
  },

  circleBottom: {
    position: "absolute",
    width: scale(155),
    height: scale(155),
    borderRadius: scale(78),

    bottom: verticalScale(-115),
    left: scale(-55),

    backgroundColor: "rgba(255,255,255,0.06)",
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },

  headerIcon: {
    width: scale(39),
    height: scale(39),
    borderRadius: moderateScale(12),

    backgroundColor: "rgba(255,255,255,0.16)",

    alignItems: "center",
    justifyContent: "center",

    marginRight: scale(11),
  },

  headerText: {
    flex: 1,
  },

  label: {
    fontSize: moderateScale(14),
    color: "#FFFFFF",
    fontFamily: "Inter_700Bold",
  },

subtitle: {
  fontSize: moderateScale(10),
  color: "#DCEEFF",
  fontFamily: "Inter_400Regular",
  marginTop: verticalScale(1),
},

  ecoBadge: {
    width: scale(34),
    height: scale(34),
    borderRadius: scale(17),

    backgroundColor: "rgba(255,255,255,0.12)",

    alignItems: "center",
    justifyContent: "center",

    marginLeft: scale(8),
  },

balanceSection: {
  marginTop: verticalScale(8),
  marginBottom: verticalScale(8),
},

balanceCaption: {
  fontSize: moderateScale(9),
  color: "#DCEEFF",
  fontFamily: "Inter_600SemiBold",
  letterSpacing: 1,
},

pointsRow: {
  flexDirection: "row",
  alignItems: "baseline",
  marginTop: verticalScale(2),
},

points: {
  fontSize: moderateScale(36),
  color: "#FFFFFF",
  fontFamily: "Inter_800ExtraBold",
  letterSpacing: -1,
  flexShrink: 1,
},

pointsUnit: {
  fontSize: moderateScale(14),
  color: "#EAF5FF",
  fontFamily: "Inter_600SemiBold",
  marginLeft: scale(6),
},


footer: {
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "space-between",
  borderTopWidth: 1,
  borderTopColor: "rgba(255,255,255,0.20)",
  paddingTop: verticalScale(10),
  gap: scale(8),
  zIndex: 2,
},

footerInfo: {
  flexDirection: "row",
  alignItems: "center",
  flex: 1,
  minWidth: 0,
  gap: scale(6),
},

footerText: {
  fontSize: moderateScale(10),
  color: "#EAF5FF",
  fontFamily: "Inter_500Medium",
  flexShrink: 1,
},

button: {
  backgroundColor: "#FFFFFF",
  borderRadius: moderateScale(10),
  paddingHorizontal: scale(12),
  paddingVertical: verticalScale(8),
  minHeight: verticalScale(36),

  justifyContent: "center",
  alignItems: "center",

  flexShrink: 0,
  zIndex: 10,
  elevation: 3,
},

buttonContent: {
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "center",
  flexWrap: "nowrap",
  gap: scale(6),
},

buttonText: {
  fontSize: moderateScale(11),
  color: "#FFF",
  fontFamily: "Inter_700Bold",
  flexShrink: 0,
  includeFontPadding: false,
},

buttonPressed: {
  backgroundColor: "#EAF5FF",
  opacity: 0.9,
},
});
