import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, Platform } from "react-native";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter } from "expo-router";

interface MenuItem {
  key: string;
  label: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
  onPress?: () => void;
}

type ProfileBodyProps = {
  onAccountSettings?: () => void;
  onPrivacySecurity?: () => void;
  onDepositHistory?: () => void;
  onHelpSupport?: () => void;
  onAbout?: () => void;
};

export default function ProfileBody({
  onAccountSettings,
  onPrivacySecurity,
  onDepositHistory,
  onHelpSupport,
  onAbout,
}: ProfileBodyProps) {
  const router = useRouter();

  // Previously split into two sections (ACCOUNT / APP) each with their own
  // card. Now flattened into one list so everything renders inside a
  // single card, with one shared section label above it.
  const items: MenuItem[] = [
    {
      key: "account-settings",
      label: "Account Settings",
      subtitle: "Profile, personal info, password, linked accounts",
      icon: "settings-outline",
      onPress: onAccountSettings ?? (() => router.push("/profile/account-settings")),
    },
    {
      key: "privacy",
      label: "Privacy & Security",
      subtitle: "Privacy, security, 2FA, devices, data",
      icon: "shield-checkmark-outline",
      onPress: onPrivacySecurity ?? (() => router.push("/profile/privacy-security")),
    },
     {
      key: "help",
      label: "Help & Support",
      subtitle: "FAQs, contact support, report a problem",
      icon: "help-circle-outline",
      onPress: onHelpSupport ?? (() => router.push("/profile/help-support")),
    },
    {
      key: "about",
      label: "About",
      subtitle: "About us, terms, privacy policy, version",
      icon: "information-circle-outline",
      onPress: onAbout ?? (() => router.push("/profile/about")),
    },
  ];

  return (
    <View className="mb-5">
      <Text className="ml-1 mb-2 text-xs font-semibold tracking-wide text-[#9CA3AF]">SETTINGS</Text>

      <View className="rounded-xl bg-white px-1" style={styles.menuCard}>
        {items.map((item, i) => (
          <TouchableOpacity
            key={item.key}
            className={`${i !== items.length - 1 ? "border-b border-[#F1F2F4] " : ""}flex-row items-center px-3`}
            onPress={item.onPress}
            activeOpacity={0.6}
          >
            <View className="items-center justify-center rounded-xl bg-[#F3F4F6]" style={styles.menuIconWrap}>
              <Ionicons name={item.icon} size={moderateScale(18)} color="#374151" />
            </View>

            <View className="mr-2 flex-1">
              <Text className="font-medium text-[#1D1D1D]" style={styles.menuLabel}>{item.label}</Text>
              <Text className="text-[#9CA3AF]" numberOfLines={2}>
                {item.subtitle}
              </Text>
            </View>

            <Ionicons name="chevron-forward" size={moderateScale(18)} color="#B0B6BE" />
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  menuCard: {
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
  menuIconWrap: {
    width: scale(36),
    height: scale(36),
    borderRadius: scale(12),
    marginRight: scale(12),
  },
  menuLabel: {
    marginBottom: verticalScale(2),
  },
});
