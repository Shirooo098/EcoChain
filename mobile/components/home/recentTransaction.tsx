import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Alert } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";

const transactions = [
  {
    title: "K-123 Sto. Nino",
    subtitle: "Glass Bottles · 2.1kg",
    points: "+45",
    time: "2 hours ago",
  },
  {
    title: "K-123 Sto. Nino",
    subtitle: "Paper, Cardboard · 2.5kg",
    points: "+20",
    time: "4 days ago",
  },
  {
    title: "K-123 Sto. Nino",
    subtitle: "Glass Bottles · 3.1kg",
    points: "+60",
    time: "7 days ago",
  },
];

export default function RecentTransaction() {
  const handleViewAll = () => {
    Alert.alert(
      "No history yet",
      "You don't have any transaction history yet.",
    );
  };

  const handleCardPress = () => {
    Alert.alert(
      "No transaction details yet",
      "Transaction details are not available yet.",
    );
  };

  return (
    <View style={styles.container}>
      <View className="flex-row items-center justify-between" style={styles.header}>
        <Text className="text-[#111827]" style={styles.title}>Deposit transactions</Text>

        <TouchableOpacity
          onPress={handleViewAll}
          style={styles.viewAllButton}
          accessibilityRole="button"
          accessibilityLabel="View all deposit transactions"
        >
          <Text className="text-[#6FA8DC]" style={styles.viewAll}>View all</Text>
        </TouchableOpacity>
      </View>

      {transactions.map((item, index) => (
        <TouchableOpacity
          key={index}
          className="bg-white"
          style={styles.card}
          activeOpacity={0.8}
          onPress={handleCardPress}
          accessibilityRole="button"
          accessibilityLabel={`${item.title}, ${item.subtitle}, ${item.points} points, ${item.time}`}
          accessibilityHint="Opens transaction details"
        >
          <View className="flex-1 flex-row items-center" style={styles.leftSection}>
            <View style={styles.iconContainer}>
              <Ionicons
                name="location-outline"
                size={moderateScale(20)}
                color="#6c71bb"
              />
            </View>

            <View style={styles.textContainer}>
              <Text
                className="text-[#111827]"
                style={styles.location}
                numberOfLines={1}
                ellipsizeMode="tail"
              >
                {item.title}
              </Text>

              <Text
                className="text-[#8A8A8A]"
                style={styles.subtitle}
                numberOfLines={1}
                ellipsizeMode="tail"
              >
                {item.subtitle}
              </Text>
            </View>
          </View>

          <View className="items-end justify-center" style={styles.rightSection}>
            <Text className="text-[#6FA8DC]" style={styles.points}>{item.points}</Text>

            <Text className="text-[#A0A0A0]" style={styles.time}>{item.time}</Text>
          </View>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: scale(16),
    marginTop: verticalScale(16),
    marginBottom: verticalScale(14),
  },

  header: {
    marginBottom: verticalScale(14),
  },

  title: {
    fontSize: moderateScale(22),
    color: "#111827",
    fontFamily: "Inter_700Bold",
  },

  viewAll: {
    fontSize: moderateScale(14),
    color: "#6FA8DC",
    fontFamily: "Inter_500Medium",
  },

  viewAllButton: {
    minHeight: 48,
    justifyContent: "center",
    paddingHorizontal: scale(8),
  },

  card: {
    backgroundColor: "#FFFFFF",

    borderRadius: moderateScale(20),

    padding: moderateScale(16),

    marginBottom: verticalScale(12),

    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },

    shadowOpacity: 0.15,
    shadowRadius: moderateScale(6),

    elevation: 6,
  },

  leftSection: {
    flex: 1,
    minWidth: 0,

    paddingRight: scale(8),
  },

  iconContainer: {
    width: moderateScale(52),
    height: moderateScale(52),

    borderRadius: moderateScale(16),

    justifyContent: "center",
    alignItems: "center",
  },

  textContainer: {
    flex: 1,
    minWidth: 0,

    marginRight: scale(8),
  },

  location: {
    fontSize: moderateScale(16),
    color: "#111827",
    fontFamily: "Inter_700Bold",
  },

  subtitle: {
    marginTop: verticalScale(2),

    fontSize: moderateScale(13),

    color: "#8A8A8A",

    fontFamily: "Inter_400Regular",
  },

  rightSection: {
    flexShrink: 0,

    marginLeft: scale(8),
  },

  points: {
    fontSize: moderateScale(18),
    color: "#6FA8DC",
    fontFamily: "Inter_700Bold",
  },

  time: {
    marginTop: verticalScale(4),

    fontSize: moderateScale(12),

    color: "#A0A0A0",

    fontFamily: "Inter_400Regular",
  },
});
