import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import Ionicons from "@expo/vector-icons/Ionicons";

const ACCENT = "#2F5D8A";

interface SecurityRow {
  key: string;
  label: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
  rightText?: string;
  onPress?: () => void;
}

interface SecuritySection {
  key: string;
  title: string;
  rows: SecurityRow[];
}

type PrivacySecurityScreenProps = {
  onBack?: () => void;
  tabBarHeight?: number;
  twoFactorEnabled?: boolean;
  biometricEnabled?: boolean;
  activeDevicesCount?: number;
  onPrivacySettings?: () => void;
  onDataPermissions?: () => void;
  onSecurity?: () => void;
  onTwoFactor?: () => void;
  onManageDevices?: () => void;
};

export default function PrivacySecurityScreen({
  onBack,
  tabBarHeight = 0,
  twoFactorEnabled = false,
  biometricEnabled = true,
  onPrivacySettings,
  onDataPermissions,
  onSecurity,
  onTwoFactor,
}: PrivacySecurityScreenProps) {
  const insets = useSafeAreaInsets();
  const bottomClearance = insets.bottom + tabBarHeight;

  const bannerBody =
    twoFactorEnabled && biometricEnabled
      ? "Two-factor authentication and biometric unlock are both on."
      : twoFactorEnabled
        ? "Two-factor authentication is on. Biometric unlock is available."
        : biometricEnabled
          ? "Two-factor authentication is available and biometric unlock is on."
          : "Two-factor authentication and biometric unlock are available.";

  const sections: SecuritySection[] = [
    {
      key: "privacy",
      title: "Privacy",
      rows: [
        {
          key: "privacy-settings",
          label: "Privacy settings",
          subtitle: "Who can see your recycling activity",
          icon: "eye-outline",
          onPress: onPrivacySettings,
        },
        {
          key: "data-permissions",
          label: "Data & permissions",
          subtitle: "App access and stored data",
          icon: "server-outline",
          onPress: onDataPermissions,
        },
      ],
    },
    {
      key: "security",
      title: "Security",
      rows: [
        {
          key: "security",
          label: "Security",
          subtitle: "Biometrics and login alerts",
          icon: "shield-outline",
          onPress: onSecurity,
        },
        {
          key: "two-factor",
          label: "Two-factor authentication",
          subtitle: "",
          icon: "finger-print-outline",
          rightText: twoFactorEnabled ? "On" : "Off",
          onPress: onTwoFactor,
        },
      ],
    },
  ];

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: insets.top + verticalScale(6),
          paddingBottom: bottomClearance + verticalScale(48),
        },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={onBack}
          activeOpacity={0.6}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Ionicons name="arrow-back" size={moderateScale(20)} color="#1A2230" />
        </TouchableOpacity>
        <View>
          <Text style={styles.headerTitle}>Privacy & security</Text>
          <Text style={styles.headerSubtitle}>Control your data and access</Text>
        </View>
      </View>

      {/* Status banner */}
      <View style={styles.banner}>
        <View style={styles.bannerIconWrap}>
          <Ionicons
            name="shield-checkmark-outline"
            size={moderateScale(18)}
            color={ACCENT}
          />
        </View>
        <View style={styles.bannerTextWrap}>
          <Text style={styles.bannerTitle}>Your account is protected</Text>
          <Text style={styles.bannerBody}>{bannerBody}</Text>
        </View>
      </View>

      {/* Sections */}
      {sections.map((section) => (
        <View key={section.key} style={styles.sectionWrap}>
          <Text style={styles.sectionLabel}>{section.title}</Text>
          <View style={styles.card}>
            {section.rows.map((row, i) => {
              const isLast = i === section.rows.length - 1;

              return (
                <TouchableOpacity
                  key={row.key}
                  style={[styles.menuItem, !isLast && styles.menuItemBorder]}
                  onPress={row.onPress}
                  activeOpacity={0.6}
                >
                  <Ionicons
                    name={row.icon}
                    size={moderateScale(18)}
                    color="#3C4350"
                    style={styles.menuIcon}
                  />
                  <View style={styles.textContainer}>
                    <Text style={styles.menuLabel}>{row.label}</Text>
                    {!!row.subtitle && (
                      <Text style={styles.menuSubtitle} numberOfLines={1}>
                        {row.subtitle}
                      </Text>
                    )}
                  </View>
                  {!!row.rightText && (
                    <Text style={styles.rightText}>{row.rightText}</Text>
                  )}
                  <Ionicons
                    name="chevron-forward"
                    size={moderateScale(16)}
                    color="#B8BEC8"
                  />
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#EAF0F8" },
  content: { paddingHorizontal: scale(16) },

  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: verticalScale(10),
    marginBottom: verticalScale(6),
  },
  backButton: {
    width: scale(32),
    height: scale(32),
    alignItems: "center",
    justifyContent: "center",
    marginRight: scale(8),
  },
  headerTitle: { fontSize: moderateScale(16), fontWeight: "700", color: "#1A2230" },
  headerSubtitle: {
    fontSize: moderateScale(11),
    color: "#6B7A90",
    marginTop: verticalScale(2),
  },

  banner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: scale(14),
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "#DDE4EE",
    padding: scale(14),
    marginBottom: verticalScale(18),
  },
  bannerIconWrap: {
    width: scale(34),
    height: scale(34),
    borderRadius: scale(9),
    backgroundColor: "#DCE6F4",
    alignItems: "center",
    justifyContent: "center",
    marginRight: scale(12),
  },
  bannerTextWrap: { flex: 1 },
  bannerTitle: {
    fontSize: moderateScale(13),
    fontWeight: "700",
    color: "#1A2230",
    marginBottom: verticalScale(2),
  },
  bannerBody: {
    fontSize: moderateScale(11),
    lineHeight: moderateScale(16),
    color: "#6B7A90",
  },

  sectionWrap: { marginBottom: verticalScale(18) },
  sectionLabel: {
    fontSize: moderateScale(11),
    fontWeight: "500",
    color: "#6B7A90",
    marginLeft: scale(4),
    marginBottom: verticalScale(6),
  },

  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: scale(14),
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "#DDE4EE",
    overflow: "hidden",
  },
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
  rightText: {
    fontSize: moderateScale(11),
    color: "#6B7A90",
    marginRight: scale(6),
  },
});