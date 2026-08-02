import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, Platform } from "react-native";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import Ionicons from "@expo/vector-icons/Ionicons";

type MenuItem = {
  key: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  onPress?: () => void;
};

type ProfileBodyProps = {
  totalKg?: number;
  points?: number;
  onAccountSettings?: () => void;
  onPrivacySecurity?: () => void;
  onNotifications?: () => void;
  onHelpSupport?: () => void;
};

export default function ProfileBody({
  totalKg = 0,
  points = 0,
  onAccountSettings,
  onPrivacySecurity,
  onNotifications,
  onHelpSupport,
}: ProfileBodyProps) {
  const menuItems: MenuItem[] = [
    {
      key: "account",
      label: "Account Settings",
      icon: "settings-outline",
      onPress: onAccountSettings,
    },
    {
      key: "privacy",
      label: "Privacy & Security",
      icon: "shield-checkmark-outline",
      onPress: onPrivacySecurity,
    },
    {
      key: "notifications",
      label: "Notifications",
      icon: "notifications-outline",
      onPress: onNotifications,
    },
    {
      key: "help",
      label: "Help & Support",
      icon: "help-circle-outline",
      onPress: onHelpSupport,
    },
  ];

  return (
    <View>
      {/* Stats Card */}
      <View style={styles.statsCard}>
        <View style={styles.statBlock}>
          <Text style={styles.statLabel}>Total Kg</Text>
          <Text style={styles.statValue}>{totalKg}</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statBlock}>
          <Text style={styles.statLabel}>Points</Text>
          <Text style={[styles.statValue, styles.pointsValue]}>{points}</Text>
        </View>
      </View>

      {/* Menu Card */}
      <View style={styles.menuCard}>
        {menuItems.map((item, i) => (
          <TouchableOpacity
            key={item.key}
            style={[
              styles.menuRow,
              i !== menuItems.length - 1 && styles.menuRowBorder,
            ]}
            onPress={item.onPress}
            activeOpacity={0.6}
          >
            <View style={styles.menuIconWrap}>
              <Ionicons
                name={item.icon}
                size={moderateScale(18)}
                color="#374151"
              />
            </View>
            <Text style={styles.menuLabel}>{item.label}</Text>
            <Ionicons
              name="chevron-forward"
              size={moderateScale(18)}
              color="#B0B6BE"
            />
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  statsCard: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: scale(18),
    paddingVertical: verticalScale(18),
    marginBottom: verticalScale(16),
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOpacity: 0.06,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 3 },
      },
      android: { elevation: 2 },
    }),
  },

  statBlock: {
    flex: 1,
    alignItems: "center",
  },

  statDivider: {
    width: 1,
    backgroundColor: "#E5E7EB",
  },

  statLabel: {
    fontSize: moderateScale(12),
    color: "#9CA3AF",
    marginBottom: verticalScale(6),
  },

  statValue: {
    fontSize: moderateScale(20),
    fontWeight: "700",
    color: "#1D1D1D",
  },

  pointsValue: {
    color: "#22C55E",
  },

  menuCard: {
    backgroundColor: "#fff",
    borderRadius: scale(18),
    paddingHorizontal: scale(4),
    marginBottom: verticalScale(16),
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOpacity: 0.05,
        shadowRadius: 6,
        shadowOffset: { width: 0, height: 2 },
      },
      android: { elevation: 1 },
    }),
  },

  menuRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: verticalScale(14),
    paddingHorizontal: scale(12),
  },

  menuRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: "#F1F2F4",
  },

  menuIconWrap: {
    width: scale(32),
    height: scale(32),
    borderRadius: scale(16),
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
    marginRight: scale(12),
  },

  menuLabel: {
    flex: 1,
    fontSize: moderateScale(15),
    color: "#1D1D1D",
  },
});