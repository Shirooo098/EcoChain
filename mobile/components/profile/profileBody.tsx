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

interface MenuSection {
  key: string;
  title: string;
  items: MenuItem[];
}

type ProfileBodyProps = {
  onAccountSettings?: () => void;
  onPrivacySecurity?: () => void;
  onDepositHistory?: () => void;
  onPreferences?: () => void;
  onHelpSupport?: () => void;
  onAbout?: () => void;
};

export default function ProfileBody({
  onAccountSettings,
  onPrivacySecurity,
  onDepositHistory,
  onPreferences,
  onHelpSupport,
  onAbout,
}: ProfileBodyProps) {
  const router = useRouter();

  const sections: MenuSection[] = [
    {
      key: "account",
      title: "ACCOUNT",
      items: [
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
          onPress: onPrivacySecurity,
        },
      ],
    },
    {
      key: "app",
      title: "APP",
      items: [
        {
          key: "preferences",
          label: "Preferences",
          subtitle: "Notifications, language, appearance",
          icon: "options-outline",
          onPress: onPreferences,
        },
        {
          key: "help",
          label: "Help & Support",
          subtitle: "FAQs, contact support, report a problem",
          icon: "help-circle-outline",
          onPress: onHelpSupport,
        },
        {
          key: "about",
          label: "About",
          subtitle: "About us, terms, privacy policy, version",
          icon: "information-circle-outline",
          onPress: onAbout,
        },
      ],
    },
  ];

  return (
    <View>
      {sections.map((section) => (
        <View key={section.key} style={styles.sectionWrap}>
          <Text style={styles.sectionTitle}>{section.title}</Text>

          <View style={styles.menuCard}>
            {section.items.map((item, i) => (
              <TouchableOpacity
                key={item.key}
                style={[
                  styles.menuRow,
                  i !== section.items.length - 1 && styles.menuRowBorder,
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

                <View style={styles.menuTextWrap}>
                  <Text style={styles.menuLabel}>{item.label}</Text>
                  <Text style={styles.menuSubtitle} numberOfLines={2}>
                    {item.subtitle}
                  </Text>
                </View>

                <Ionicons
                  name="chevron-forward"
                  size={moderateScale(18)}
                  color="#B0B6BE"
                />
              </TouchableOpacity>
            ))}
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  sectionWrap: {
    marginBottom: verticalScale(20),
  },
  sectionTitle: {
    fontSize: moderateScale(12),
    fontWeight: "600",
    color: "#9CA3AF",
    letterSpacing: 0.5,
    marginBottom: verticalScale(8),
    marginLeft: scale(4),
  },
  menuCard: {
    backgroundColor: "#fff",
    borderRadius: scale(18),
    paddingHorizontal: scale(4),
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
    width: scale(36),
    height: scale(36),
    borderRadius: scale(18),
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
    marginRight: scale(12),
  },
  menuTextWrap: {
    flex: 1,
    marginRight: scale(8),
  },
  menuLabel: {
    fontSize: moderateScale(15),
    fontWeight: "500",
    color: "#1D1D1D",
    marginBottom: verticalScale(2),
  },
  menuSubtitle: {
    fontSize: moderateScale(12.5),
    color: "#9CA3AF",
  },
});