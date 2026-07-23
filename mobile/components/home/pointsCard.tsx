import { useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { MaterialCommunityIcons, Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import {
  scale,
  verticalScale,
  moderateScale,
} from "react-native-size-matters";

type PointsCardProps = {
  showButton?: boolean;
  title?: string;
};

export default function PointsCard({
  showButton = true,
  title = "Total Eco Points",
}: PointsCardProps) {
  const [showPoints, setShowPoints] = useState(true);

  return (
    <View style={styles.card}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.label}>{title}</Text>

        <TouchableOpacity onPress={() => setShowPoints(!showPoints)}>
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
            <Text style={styles.points}>
              67.67
              <Text style={styles.pointsUnit}> pts</Text>
            </Text>
          ) : (
            <Text style={styles.hiddenPoints}>************</Text>
          )}

          <Text style={styles.subtitle}>
            Earn rewards by recycling
          </Text>
        </View>
      </View>

      {/* Button */}
      {showButton && (
        <TouchableOpacity
          style={styles.button}
          onPress={() => router.push("/(tabs)/reward")}
        >
          <Text style={styles.buttonText}>Redeem Points</Text>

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
  padding: moderateScale(16), // was 20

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
  width: scale(48), // was 56
  height: scale(48), // was 56
  borderRadius: scale(24),

  backgroundColor: "#EAF4FF",

  justifyContent: "center",
  alignItems: "center",
},

pointsWrapper: {
  flex: 1,
  marginLeft: scale(12), // was 14
},

points: {
  fontSize: moderateScale(30), // was 34
  color: "#2F5E92",
  fontFamily: "Inter_800ExtraBold",
},

pointsUnit: {
  fontSize: moderateScale(14), // was 16
  color: "#6EA4D7",
  fontFamily: "Inter_600SemiBold",
},

subtitle: {
  marginTop: verticalScale(1), // was 2
  fontSize: moderateScale(11), // was 12
  color: "#8B9098",
  fontFamily: "Inter_400Regular",
},

button: {
  height: verticalScale(42), // was 48

  backgroundColor: "#6EA4D7",

  borderRadius: moderateScale(12),

  flexDirection: "row",
  justifyContent: "center",
  alignItems: "center",
},

buttonText: {
  color: "#FFFFFF",
  fontSize: moderateScale(14), // was 15
  fontFamily: "Inter_600SemiBold",
},


    hiddenPoints: {
    fontSize: moderateScale(20),
    color: "#2F5E92",
    fontFamily: "Inter_700Bold",
    includeFontPadding: false,
  },
});