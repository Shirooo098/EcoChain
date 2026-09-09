import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from "react-native";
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

  const items: MenuItem[] = [
    {
      key: "account-settings",
      label: "Account Settings",
      subtitle: "Profile, personal info, password, linked accounts",
      icon: "settings-outline",
      onPress:
        onAccountSettings ??
        (() => router.push("/profile/account-settings")),
    },
    {
      key: "privacy",
      label: "Privacy & Security",
      subtitle: "Privacy, security, 2FA, devices, data",
      icon: "shield-checkmark-outline",
      onPress:
        onPrivacySecurity ??
        (() => router.push("/profile/privacy-security")),
    },
    {
      key: "kiosk-pass",
      label: "Kiosk Pass",
      subtitle: "Create a pass to use at an EcoChain kiosk",
      icon: "qr-code-outline",
      onPress: () => router.push("/home/kiosk-pass"),
    },
    {
      key: "help",
      label: "Help & Support",
      subtitle: "FAQs, contact support, report a problem",
      icon: "help-circle-outline",
      onPress:
        onHelpSupport ??
        (() => router.push("/profile/help-support")),
    },
    {
      key: "about",
      label: "About",
      subtitle: "About us, terms, privacy policy, version",
      icon: "information-circle-outline",
      onPress:
        onAbout ??
        (() => router.push("/profile/about")),
    },
  ];

  return (
    <View style={styles.container}>
      {/* Section Header */}
      <Text style={styles.sectionTitle}>SETTINGS</Text>

      {/* iOS-style grouped settings */}
      <View style={styles.settingsCard}>
        {items.map((item, index) => {
          const isLast = index === items.length - 1;

          return (
            <TouchableOpacity
              key={item.key}
              style={[
                styles.menuItem,
                !isLast && styles.menuItemBorder,
              ]}
              onPress={item.onPress}
              activeOpacity={0.5}
            >
              {/* Icon */}
              <View style={styles.iconContainer}>
                <Ionicons
                  name={item.icon}
                  size={moderateScale(19)}
                  color="#5F6368"
                />
              </View>

              {/* Text */}
              <View style={styles.textContainer}>
                <Text style={styles.menuLabel}>{item.label}</Text>

                <Text
                  style={styles.menuSubtitle}
                  numberOfLines={2}
                >
                  {item.subtitle}
                </Text>
              </View>

              {/* Chevron */}
              <Ionicons
                name="chevron-forward"
                size={moderateScale(17)}
                color="#C1C5CA"
              />
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: verticalScale(20),
  },

  sectionTitle: {
    marginLeft: scale(4),
    marginBottom: verticalScale(7),
    fontSize: moderateScale(12),
    fontWeight: "600",
    letterSpacing: 0.4,
    color: "#8E8E93",
  },


  settingsCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: scale(13),
    overflow: "hidden",

    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOpacity: 0.04,
        shadowRadius: 4,
        shadowOffset: {
          width: 0,
          height: 1,
        },
      },
      android: {
        elevation: 1,
      },
    }),
  },

  menuItem: {
    minHeight: verticalScale(62),
    paddingVertical: verticalScale(8),
    paddingLeft: scale(14),
    paddingRight: scale(12),

    flexDirection: "row",
    alignItems: "center",
  },

  menuItemBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#E5E5EA",
  },


  iconContainer: {
    width: scale(34),
    height: scale(34),
    borderRadius: scale(9),

    backgroundColor: "#F2F2F7",

    alignItems: "center",
    justifyContent: "center",

    marginRight: scale(12),
  },


  textContainer: {
    flex: 1,
    paddingRight: scale(8),
  },

  menuLabel: {
    fontSize: moderateScale(15),
    fontWeight: "500",
    color: "#1C1C1E",
    marginBottom: verticalScale(2),
  },

  menuSubtitle: {
    fontSize: moderateScale(13),
    lineHeight: moderateScale(17),
    color: "#8E8E93",
  },
});