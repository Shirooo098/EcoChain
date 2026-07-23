import React from "react";
import {
  View,
  Text,
  StyleSheet,
} from "react-native";
import {
  scale,
  verticalScale,
  moderateScale,
} from "react-native-size-matters";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";

const history = [
  {
    id: "1",
    title: "5kg Premium Rice",
    subtitle: "Redeemed Reward",
    date: "July 20, 2026",
    points: "-1,200 pts",
    status: "Completed",
    icon: "🍚",
    color: "#45A16C",
  },
  {
    id: "2",
    title: "Lucky Me Pancit Canton (6 pcs)",
    subtitle: "Redeemed Reward",
    date: "July 18, 2026",
    points: "-450 pts",
    status: "Completed",
    icon: "🍜",
    color: "#45A16C",
  },
  {
    id: "3",
    title: "Plastic Bottle Deposit",
    subtitle: "Recycling Reward",
    date: "July 17, 2026",
    points: "+120 pts",
    status: "Earned",
    icon: "recycle-outline",
    color: "#4B9462",
  },
  {
    id: "4",
    title: "Cardboard Deposit",
    subtitle: "Recycling Reward",
    date: "July 15, 2026",
    points: "+95 pts",
    status: "Earned",
    icon: "cube-outline",
    color: "#6EA4D7",
  },
];

export default function WalletHistory() {
  return (
    <>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>RECENT ACTIVITY</Text>

        <Text style={styles.headerSubtitle}>
          Latest Transactions
        </Text>
      </View>

      {history.map((item) => (
        <View key={item.id} style={styles.card}>
          <View style={styles.left}>
<View
  style={[
    styles.iconContainer,
    { backgroundColor: "#F5F5F3" },
  ]}
>
  {item.icon === "recycle-outline" ? (
    <Ionicons
      name={"recycle-outline" as any}
      size={24}
      color="#45A16C"
    />
  ) : item.icon === "cube-outline" ? (
    <MaterialCommunityIcons
      name="package-variant"
      size={24}
      color="#6EA4D7"
    />
  ) : (
    <Text style={styles.icon}>{item.icon}</Text>
  )}
</View>

            <View style={styles.info}>
              <Text style={styles.title}>
                {item.title}
              </Text>

              <Text style={styles.subtitle}>
                {item.subtitle}
              </Text>

              <Text style={styles.date}>
                {item.date}
              </Text>
            </View>
          </View>

          <View style={styles.right}>
            <Text
              style={[
                styles.points,
                {
                  color: item.points.startsWith("+")
                    ? "#45A16C"
                    : "#D9534F",
                },
              ]}
            >
              {item.points}
            </Text>

            <Text style={styles.status}>
              {item.status}
            </Text>
          </View>
        </View>
      ))}
    </>
  );
}

const styles = StyleSheet.create({
  header: {
    marginTop: verticalScale(24),
    marginBottom: verticalScale(16),

    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  headerTitle: {
    fontSize: moderateScale(15),
    fontFamily: "Inter_700Bold",
    color: "#8E9892",
  },

  headerSubtitle: {
    fontSize: moderateScale(13),
    fontFamily: "Inter_600SemiBold",
    color: "#45A16C",
  },

  card: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",

    backgroundColor: "#FFFFFF",

    borderRadius: moderateScale(18),

    padding: moderateScale(16),

    marginBottom: verticalScale(14),

    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 5,
    shadowOffset: {
      width: 0,
      height: 2,
    },

    elevation: 4,
  },

  left: {
    flexDirection: "row",
    flex: 1,
  },

  icon: {
    fontSize: moderateScale(28),
  },

  iconContainer: {
    width: moderateScale(52),
    height: moderateScale(52),

    borderRadius: moderateScale(14),

    justifyContent: "center",
    alignItems: "center",
  },

  info: {
    marginLeft: scale(12),
    flex: 1,
  },

  title: {
    fontSize: moderateScale(15),
    fontFamily: "Inter_700Bold",
    color: "#222",
  },

  subtitle: {
    marginTop: verticalScale(2),

    fontSize: moderateScale(13),

    fontFamily: "Inter_400Regular",

    color: "#7D8680",
  },

  date: {
    marginTop: verticalScale(6),

    fontSize: moderateScale(12),

    fontFamily: "Inter_400Regular",

    color: "#A3AAA5",
  },

  right: {
    alignItems: "flex-end",
  },

  points: {
    fontSize: moderateScale(15),
    fontFamily: "Inter_700Bold",
  },

  status: {
    marginTop: verticalScale(6),

    fontSize: moderateScale(12),

    color: "#45A16C",

    fontFamily: "Inter_600SemiBold",
  },
});