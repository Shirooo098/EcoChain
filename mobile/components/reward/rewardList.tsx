import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import {
  scale,
  verticalScale,
  moderateScale,
} from "react-native-size-matters";

const rewards = [
  {
    id: "1",
    title: "5kg Premium\nRice",
    points: 1200,
    icon: "🍚",
    badge: "",
  },
  {
    id: "2",
    title: "Lucky Me\nPancit Canton (6 pcs)",
    points: 450,
    icon: "🍜",
    badge: "",
  },
  {
    id: "3",
    title: "555 Tuna\n(6 Cans)",
    points: 800,
    icon: "🥫",
    badge: "",
  },
  {
    id: "4",
    title: "Argentina Corned\nBeef (3 Cans)",
    points: 900,
    icon: "🥫",
    badge: "",
  },
  {
    id: "5",
    title: "Surf Powder\n1kg",
    points: 700,
    icon: "🧺",
    badge: "",
  },
  {
    id: "6",
    title: "Safeguard Soap\n(3 Bars)",
    points: 450,
    icon: "🧼",
    badge: "",
  },
];

export default function RewardList() {
  return (
    <>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>REDEEM REWARDS</Text>

        <Text
          style={styles.headerSubtitle}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.8}
        >
          Points update instantly
        </Text>
      </View>

      <View style={styles.grid}>
        {rewards.map((item) => (
          <View key={item.id} style={styles.card}>
            {item.badge ? (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>
                  {item.badge}
                </Text>
              </View>
            ) : null}

            <View style={styles.iconBox}>
              <Text style={styles.icon}>
                {item.icon}
              </Text>
            </View>

            <Text
              style={styles.title}
              numberOfLines={2}
            >
              {item.title}
            </Text>

            <Text style={styles.points}>
              {item.points.toLocaleString()} pts
            </Text>

            <TouchableOpacity style={styles.button}>
              <Text style={styles.buttonText}>
                Redeem
              </Text>
            </TouchableOpacity>
          </View>
        ))}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  header: {
    marginTop: verticalScale(24),
    marginBottom: verticalScale(16),
    flexDirection: "row",
    alignItems: "center",
  },

  headerTitle: {
    flex: 1,
    fontSize: moderateScale(15),
    fontFamily: "Inter_700Bold",
    color: "#8E9892",
  },

  headerSubtitle: {
    flexShrink: 1,
    fontSize: moderateScale(13),
    color: "#45A16C",
    fontFamily: "Inter_600SemiBold",
    textAlign: "right",
    marginLeft: scale(10),
  },

  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },

  card: {
    width: "48%",
    height: verticalScale(210),

    backgroundColor: "#FFF",
    borderRadius: moderateScale(18),
    padding: moderateScale(14),

    marginBottom: verticalScale(16),

    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 5,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    elevation: 4,
  },

  badge: {
    position: "absolute",
    right: 12,
    top: 12,

    backgroundColor: "#E7F6EC",

    paddingHorizontal: 8,
    paddingVertical: 4,

    borderRadius: 10,
  },

  badgeText: {
    color: "#4B9462",
    fontFamily: "Inter_700Bold",
    fontSize: moderateScale(10),
  },

  iconBox: {
    width: moderateScale(62),
    height: moderateScale(62),

    backgroundColor: "#F5F5F3",

    borderRadius: moderateScale(16),

    justifyContent: "center",
    alignItems: "center",

    alignSelf: "center",
  },

  icon: {
    fontSize: moderateScale(30),
  },

  title: {
    marginTop: verticalScale(8),

    height: verticalScale(48),

    fontSize: moderateScale(15),
    fontFamily: "Inter_700Bold",
    color: "#1D1D1D",

    lineHeight: moderateScale(20),
  },

  points: {
    marginBottom: verticalScale(10),

    color: "#4B9462",
    fontFamily: "Inter_700Bold",
    fontSize: moderateScale(15),
  },

  button: {
    backgroundColor: "#6EA4D7",

    height: verticalScale(40),

    borderRadius: moderateScale(10),

    justifyContent: "center",
    alignItems: "center",
  },

  buttonText: {
    color: "#FFF",
    fontFamily: "Inter_700Bold",
    fontSize: moderateScale(15),
  },
});