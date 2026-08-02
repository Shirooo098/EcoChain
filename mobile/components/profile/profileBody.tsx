import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, Platform } from "react-native";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import Ionicons from "@expo/vector-icons/Ionicons";

interface MenuItem {
  key: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  onPress?: () => void;
}

export interface ProfileBodyProps {
  onAccountSettings?: () => void;
  onPrivacySecurity?: () => void;
  onNotifications?: () => void;
  onHelpSupport?: () => void;
}

export default function ProfileBody({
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