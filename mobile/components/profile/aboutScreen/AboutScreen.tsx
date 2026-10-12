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
  appName = "EcoLekta",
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
      className="flex-1 bg-[#F5F6F5]"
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
      <View className="flex-row items-center" style={styles.header}>
        <TouchableOpacity
          className="items-center justify-center" style={styles.backButton}
          onPress={onBack}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={moderateScale(20)} color="#1D1D1D" />
        </TouchableOpacity>
        <View>
          <Text className="font-bold text-[#1D1D1D]" style={styles.headerTitle}>About</Text>
          <Text className="text-[#9CA3AF]" style={styles.headerSubtitle}>{appName} by CEMO</Text>
        </View>
      </View>

      {/* App identity card */}
      <View className="items-center bg-white" style={styles.appCard}>
        <View className="items-center justify-center bg-[#6FA8DC]" style={styles.appIconWrap}>
          <FontAwesome5 name="leaf" size={moderateScale(28)} color="#fff" />
        </View>
        <Text className="font-bold text-[#1D1D1D]" style={styles.appName}>{appName}</Text>
        <Text className="text-[#9CA3AF]" style={styles.appTagline}>{tagline}</Text>
        <Text className="text-[#B0B6BE]" style={styles.appVersionText}>
          Version {version} (Build {build})
        </Text>
      </View>

      {/* Links */}
      <View style={styles.sectionWrap}>
        <View className="bg-white" style={styles.card}>
          {items.map((item, i) => (
            <TouchableOpacity
              key={item.key}
              className={`flex-row items-center ${i !== items.length - 1 ? "border-b border-[#F1F2F4]" : ""}`}
              style={styles.row}
              onPress={item.onPress}
              activeOpacity={0.6}
            >
              <View className="items-center justify-center bg-[#F3F4F6]" style={styles.iconWrap}>
                <Ionicons
                  name={item.icon}
                  size={moderateScale(18)}
                  color="#374151"
                />
              </View>
              <View className="flex-1" style={styles.rowTextWrap}>
                <Text className="font-medium text-[#1D1D1D]" style={styles.rowLabel}>{item.label}</Text>
                {!!item.subtitle && (
                  <Text className="text-[#9CA3AF]" style={styles.rowSubtitle} numberOfLines={2}>
                    {item.subtitle}
                  </Text>
                )}
              </View>
              {item.rightText && (
                <Text className="text-[#9CA3AF]" style={styles.rowRightText}>{item.rightText}</Text>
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
      <Text className="text-center text-[#B0B6BE]" style={styles.footerText}>
        © {year} {companyName}.{"\n"}All rights reserved.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({

  content: {
    paddingHorizontal: scale(20),
  },

  header: {
    paddingVertical: verticalScale(14),
  },

  backButton: {
    width: scale(36),
    height: scale(36),
    borderRadius: scale(12),
    marginRight: scale(12),
  },

  headerTitle: {
    fontSize: moderateScale(18),
  },

  headerSubtitle: {
    fontSize: moderateScale(13),
    marginTop: verticalScale(2),
  },

  appCard: {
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
    marginBottom: verticalScale(14),
  },

  appName: {
    fontSize: moderateScale(20),
  },

  appTagline: {
    fontSize: moderateScale(13.5),
    marginTop: verticalScale(4),
  },

  appVersionText: {
    fontSize: moderateScale(12),
    marginTop: verticalScale(10),
  },

  sectionWrap: {
    marginBottom: verticalScale(20),
  },

  card: {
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
    paddingVertical: verticalScale(14),
    paddingHorizontal: scale(12),
  },


  iconWrap: {
    width: scale(36),
    height: scale(36),
    borderRadius: scale(18),
    marginRight: scale(12),
  },

  rowTextWrap: {
    marginRight: scale(8),
  },

  rowLabel: {
    fontSize: moderateScale(15),
    marginBottom: verticalScale(2),
  },

  rowSubtitle: {
    fontSize: moderateScale(12.5),
  },

  rowRightText: {
    fontSize: moderateScale(13),
    marginRight: scale(6),
  },

  footerText: {
    fontSize: moderateScale(11.5),
    lineHeight: moderateScale(17),
    marginTop: verticalScale(4),
    marginBottom: verticalScale(20),
  },
});
