import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter } from "expo-router";

interface MenuItem {
  key: string;
  label: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
}

type ProfileBodyProps = {
  onAccountSettings?: () => void;
  onPrivacySecurity?: () => void;
  onKioskPass?: () => void;
  onHelpSupport?: () => void;
  onAbout?: () => void;
};

function MenuGroup({ items }: { items: MenuItem[] }) {
  return (
    <View style={styles.card}>
      {items.map((item, index) => {
        const isLast = index === items.length - 1;

        return (
          <TouchableOpacity
            key={item.key}
            style={[styles.menuItem, !isLast && styles.menuItemBorder]}
            onPress={item.onPress}
            activeOpacity={0.6}
          >
            <Ionicons
              name={item.icon}
              size={moderateScale(18)}
              color="#3C4350"
              style={styles.menuIcon}
            />
            <View style={styles.textContainer}>
              <Text style={styles.menuLabel}>{item.label}</Text>
              <Text style={styles.menuSubtitle} numberOfLines={1}>
                {item.subtitle}
              </Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={moderateScale(16)}
              color="#B8BEC8"
            />
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

export default function ProfileBody({
  onAccountSettings,
  onPrivacySecurity,
  onKioskPass,
  onHelpSupport,
  onAbout,
}: ProfileBodyProps) {
  const router = useRouter();

  const accountItems: MenuItem[] = [
    {
      key: "account-settings",
      label: "Account settings",
      subtitle: "Profile, password, linked accounts",
      icon: "person-outline",
      onPress: onAccountSettings ?? (() => router.push("/profile/account-settings")),
    },
    {
      key: "privacy",
      label: "Privacy & security",
      subtitle: "2FA, devices, your data",
      icon: "shield-checkmark-outline",
      onPress: onPrivacySecurity ?? (() => router.push("/profile/privacy-security")),
    },
  ];

  const supportItems: MenuItem[] = [
    {
      key: "help",
      label: "Help & support",
      subtitle: "FAQs, contact us, report a problem",
      icon: "help-buoy-outline",
      onPress: onHelpSupport ?? (() => router.push("/profile/help-support")),
    },
    {
      key: "about",
      label: "About",
      subtitle: "Terms, privacy policy, version",
      icon: "information-circle-outline",
      onPress: onAbout ?? (() => router.push("/profile/about")),
    },
  ];

  return (
    <View style={styles.container}>
      {/* Kiosk Pass card */}
      <View style={[styles.card, styles.kioskCard]}>
        <View style={styles.kioskIcon}>
          <Ionicons name="qr-code-outline" size={moderateScale(18)} color="#2F5D8A" />
        </View>
        <View style={styles.textContainer}>
          <Text style={styles.kioskTitle}>Kiosk Pass</Text>
          <Text style={styles.menuSubtitle} numberOfLines={1}>
            Scan in at any EcoChain kiosk
          </Text>
        </View>
        <TouchableOpacity
          style={styles.passBtn}
          activeOpacity={0.8}
          onPress={onKioskPass ?? (() => router.push("/home/kiosk-pass"))}
          accessibilityRole="button"
          accessibilityLabel="Show kiosk pass"
        >
          <Text style={styles.passBtnText}>Show pass</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.sectionLabel}>Account</Text>
      <MenuGroup items={accountItems} />

      <Text style={[styles.sectionLabel, styles.sectionGap]}>Support</Text>
      <MenuGroup items={supportItems} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: verticalScale(8) },

  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: scale(14),
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "#DDE4EE",
    overflow: "hidden",
  },

  kioskCard: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: verticalScale(12),
    paddingHorizontal: scale(12),
    marginBottom: verticalScale(18),
  },
  kioskIcon: {
    width: scale(34),
    height: scale(34),
    borderRadius: scale(9),
    backgroundColor: "#DCE6F4",
    alignItems: "center",
    justifyContent: "center",
    marginRight: scale(12),
  },
  kioskTitle: { fontSize: moderateScale(13), fontWeight: "700", color: "#1A2230" },
  passBtn: {
    backgroundColor: "#141D2B",
    borderRadius: 999,
    paddingVertical: verticalScale(8),
    paddingHorizontal: scale(16),
    marginLeft: scale(8),
  },
  passBtnText: { color: "#FFFFFF", fontSize: moderateScale(12), fontWeight: "600" },

  sectionLabel: {
    fontSize: moderateScale(11),
    fontWeight: "500",
    color: "#6B7A90",
    marginLeft: scale(4),
    marginBottom: verticalScale(6),
  },
  sectionGap: { marginTop: verticalScale(18) },

  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: verticalScale(11),
    paddingHorizontal: scale(14),
  },
  menuItemBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#E3E8EF",
  },
  menuIcon: { width: scale(22), marginRight: scale(10) },
  textContainer: { flex: 1, paddingRight: scale(8) },
  menuLabel: { fontSize: moderateScale(13), fontWeight: "600", color: "#1A2230" },
  menuSubtitle: {
    fontSize: moderateScale(11),
    color: "#6B7A90",
    marginTop: verticalScale(2),
  },
});