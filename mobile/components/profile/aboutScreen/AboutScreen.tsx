import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import Ionicons from "@expo/vector-icons/Ionicons";
import FontAwesome5 from "@expo/vector-icons/FontAwesome5";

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
  appName = "EcoChain",
  tagline = "Smart Recyclable Waste Exchange",
  version = "2.4.1",
  build = "3120",
  companyName = "City Environmental Management Office",
  year = "2026",
  licensesCount = 6,
  tabBarHeight = 0,
  onAboutUs,
  onTermsAndConditions,
  onPrivacyPolicy,
  onAppVersion,
  onOpenSourceLicenses,
}: AboutScreenProps) {
  const insets = useSafeAreaInsets();
  const bottomClearance = insets.bottom + tabBarHeight;

  const items: AboutItem[] = [
    {
      key: "about-us",
      label: "About Us",
      subtitle: "Our mission and partners",
      icon: "information-circle-outline",
      onPress: onAboutUs,
    },
    {
      key: "terms",
      label: "Terms & Conditions",
      icon: "document-text-outline",
      onPress: onTermsAndConditions,
    },
    {
      key: "privacy",
      label: "Privacy Policy",
      icon: "shield-checkmark-outline",
      onPress: onPrivacyPolicy,
    },
    {
      key: "app-version",
      label: "App Version",
      icon: "refresh-outline",
      rightText: version,
      onPress: onAppVersion,
    },

  ];

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: insets.top,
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
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={moderateScale(20)} color="#1D1D1D" />
        </TouchableOpacity>
        <View>
          <Text style={styles.headerTitle}>About</Text>
          <Text style={styles.headerSubtitle}>{appName} by CEMO</Text>
        </View>
      </View>

      {/* App identity card */}
      <View style={styles.appCard}>
        <View style={styles.appIconWrap}>
          <FontAwesome5 name="leaf" size={moderateScale(28)} color="#fff" />
        </View>
        <Text style={styles.appName}>{appName}</Text>
        <Text style={styles.appTagline}>{tagline}</Text>
        <Text style={styles.appVersionText}>
          Version {version} (Build {build})
        </Text>
      </View>

      {/* Links */}
      <View style={styles.sectionWrap}>
        <View style={styles.card}>
          {items.map((item, i) => (
            <TouchableOpacity
              key={item.key}
              style={[styles.row, i !== items.length - 1 && styles.rowBorder]}
              onPress={item.onPress}
              activeOpacity={0.6}
            >
              <View style={styles.iconWrap}>
                <Ionicons
                  name={item.icon}
                  size={moderateScale(18)}
                  color="#374151"
                />
              </View>
              <View style={styles.rowTextWrap}>
                <Text style={styles.rowLabel}>{item.label}</Text>
                {!!item.subtitle && (
                  <Text style={styles.rowSubtitle} numberOfLines={2}>
                    {item.subtitle}
                  </Text>
                )}
              </View>
              {item.rightText && (
                <Text style={styles.rowRightText}>{item.rightText}</Text>
              )}
              <Ionicons
                name="chevron-forward"
                size={moderateScale(18)}
                color="#B0B6BE"
              />
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Footer */}
      <Text style={styles.footerText}>
        © {year} {companyName}.{"\n"}All rights reserved.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#F5F6F5",
  },

  content: {
    paddingHorizontal: scale(20),
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: verticalScale(14),
  },

  backButton: {
    width: scale(36),
    height: scale(36),
    borderRadius: scale(12),
    alignItems: "center",
    justifyContent: "center",
    marginRight: scale(12),
  },

  headerTitle: {
    fontSize: moderateScale(18),
    fontWeight: "700",
    color: "#1D1D1D",
  },

  headerSubtitle: {
    fontSize: moderateScale(13),
    color: "#9CA3AF",
    marginTop: verticalScale(2),
  },

  appCard: {
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: scale(12),
    paddingVertical: verticalScale(28),
    paddingHorizontal: scale(16),
    marginTop: verticalScale(8),
    marginBottom: verticalScale(20),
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

  appIconWrap: {
    width: scale(64),
    height: scale(64),
    borderRadius: scale(12),
    backgroundColor: "#6FA8DC",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: verticalScale(14),
  },

  appName: {
    fontSize: moderateScale(20),
    fontWeight: "700",
    color: "#1D1D1D",
  },

  appTagline: {
    fontSize: moderateScale(13.5),
    color: "#9CA3AF",
    marginTop: verticalScale(4),
  },

  appVersionText: {
    fontSize: moderateScale(12),
    color: "#B0B6BE",
    marginTop: verticalScale(10),
  },

  sectionWrap: {
    marginBottom: verticalScale(20),
  },

  card: {
    backgroundColor: "#fff",
    borderRadius: scale(12),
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

  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: verticalScale(14),
    paddingHorizontal: scale(12),
  },

  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: "#F1F2F4",
  },

  iconWrap: {
    width: scale(36),
    height: scale(36),
    borderRadius: scale(18),
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
    marginRight: scale(12),
  },

  rowTextWrap: {
    flex: 1,
    marginRight: scale(8),
  },

  rowLabel: {
    fontSize: moderateScale(15),
    fontWeight: "500",
    color: "#1D1D1D",
    marginBottom: verticalScale(2),
  },

  rowSubtitle: {
    fontSize: moderateScale(12.5),
    color: "#9CA3AF",
  },

  rowRightText: {
    fontSize: moderateScale(13),
    color: "#9CA3AF",
    marginRight: scale(6),
  },

  footerText: {
    textAlign: "center",
    fontSize: moderateScale(11.5),
    color: "#B0B6BE",
    lineHeight: moderateScale(17),
    marginTop: verticalScale(4),
    marginBottom: verticalScale(20),
  },
});