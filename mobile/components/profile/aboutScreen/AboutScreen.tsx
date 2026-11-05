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
import FontAwesome5 from "@expo/vector-icons/FontAwesome5";

const ACCENT = "#2F5D8A";

interface AboutItem {
  key: string;
  label: string;
  subtitle?: string;
  icon: keyof typeof Ionicons.glyphMap;
  rightText?: string;
  onPress?: () => void;
}

type AboutScreenProps = {
  onBack?: () => void;
  appName?: string;
  tagline?: string;
  version?: string;
  build?: string;
  companyName?: string;
  year?: string;
  licensesCount?: number;
  // Height of the app's bottom tab bar, so the ScrollView's own bottom
  // padding clears it — same pattern used in Leaderboard.tsx. Without this,
  // safe-area insets alone aren't enough and the footer text renders
  // partially behind the tab bar.
  tabBarHeight?: number;
  onAboutUs?: () => void;
  onTermsAndConditions?: () => void;
  onPrivacyPolicy?: () => void;
  onAppVersion?: () => void;
  onOpenSourceLicenses?: () => void;
};

export default function AboutScreen({
  onBack,
  appName = "EcoLekta",
  tagline = "Smart Recyclable Waste Exchange",
  version = "2.4.1",
  build = "3120",
  companyName = "City Environmental Management Office",
  year = "2026",
  tabBarHeight = 0,
  onAboutUs,
  onTermsAndConditions,
  onPrivacyPolicy,
  onAppVersion,
}: AboutScreenProps) {
  const insets = useSafeAreaInsets();
  const bottomClearance = insets.bottom + tabBarHeight;

  const items: AboutItem[] = [
    {
      key: "about-us",
      label: "About us",
      subtitle: "Our mission and partners",
      icon: "information-circle-outline",
      onPress: onAboutUs,
    },
    {
      key: "terms",
      label: "Terms & conditions",
      icon: "document-text-outline",
      onPress: onTermsAndConditions,
    },
    {
      key: "privacy",
      label: "Privacy policy",
      icon: "shield-checkmark-outline",
      onPress: onPrivacyPolicy,
    },
    {
      key: "app-version",
      label: "App version",
      icon: "refresh-outline",
      rightText: version,
      onPress: onAppVersion,
    },
  ];

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: insets.top + verticalScale(6),
          paddingBottom: bottomClearance + verticalScale(64),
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
          <Text style={styles.headerTitle}>About</Text>
          <Text style={styles.headerSubtitle}>{appName} by CEMO</Text>
        </View>
      </View>

      {/* App identity card */}
      <View style={[styles.card, styles.appCard]}>
        <View style={styles.appIconWrap}>
          <FontAwesome5 name="leaf" size={moderateScale(26)} color={ACCENT} />
        </View>
        <Text style={styles.appName}>{appName}</Text>
        <Text style={styles.appTagline}>{tagline}</Text>
        <Text style={styles.appVersionText}>
          Version {version} (Build {build})
        </Text>
      </View>

      {/* Links */}
      <View style={styles.card}>
        {items.map((item, i) => {
          const isLast = i === items.length - 1;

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
                {!!item.subtitle && (
                  <Text style={styles.menuSubtitle} numberOfLines={1}>
                    {item.subtitle}
                  </Text>
                )}
              </View>
              {!!item.rightText && (
                <Text style={styles.rightText}>{item.rightText}</Text>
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

      {/* Footer */}
      <Text style={styles.footerText}>
        © {year} {companyName}.{"\n"}All rights reserved.
      </Text>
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

  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: scale(14),
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "#DDE4EE",
    overflow: "hidden",
  },

  appCard: {
    alignItems: "center",
    paddingVertical: verticalScale(24),
    paddingHorizontal: scale(16),
    marginBottom: verticalScale(18),
  },
  appIconWrap: {
    width: scale(60),
    height: scale(60),
    borderRadius: scale(16),
    backgroundColor: "#DCE6F4",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: verticalScale(12),
  },
  appName: { fontSize: moderateScale(18), fontWeight: "700", color: "#1A2230" },
  appTagline: {
    fontSize: moderateScale(12),
    color: "#6B7A90",
    marginTop: verticalScale(3),
  },
  appVersionText: {
    fontSize: moderateScale(11),
    color: "#8892A2",
    marginTop: verticalScale(8),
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

  footerText: {
    textAlign: "center",
    fontSize: moderateScale(10),
    lineHeight: moderateScale(15),
    color: "#8892A2",
    marginTop: verticalScale(18),
    marginBottom: verticalScale(20),
  },
});