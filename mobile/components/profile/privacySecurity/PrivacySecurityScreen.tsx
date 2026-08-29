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


const ACCENT_TEXT = "#4F82B3";
const ACCENT_LIGHT = "#DCEEFF";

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
  activeDevicesCount = 4,
  onPrivacySettings,
  onDataPermissions,
  onSecurity,
  onTwoFactor,
  onManageDevices,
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
      title: "PRIVACY",
      rows: [
        {
          key: "privacy-settings",
          label: "Privacy Settings",
          subtitle: "Who can see your recycling activity",
          icon: "eye-outline",
          onPress: onPrivacySettings,
        },
        {
          key: "data-permissions",
          label: "Data & Permissions",
          subtitle: "App access and stored data",
          icon: "server-outline",
          onPress: onDataPermissions,
        },
      ],
    },
    {
      key: "security",
      title: "SECURITY",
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
          label: "Two-Factor Authentication",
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
      className="flex-1 bg-[#F5F6F5]"
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: insets.top,
          paddingBottom: bottomClearance + verticalScale(48),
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
          <Text className="font-bold text-[#1D1D1D]" style={styles.headerTitle}>Privacy & Security</Text>
          <Text className="text-[#9CA3AF]" style={styles.headerSubtitle}>Control your data and access</Text>
        </View>
      </View>

      {/* Status banner */}
      <View className="flex-row rounded-xl" style={styles.banner}>
        <View className="items-center justify-center rounded-xl bg-[#C7E3FF]" style={styles.bannerIconWrap}>
          <Ionicons
            name="shield-checkmark-outline"
            size={moderateScale(18)}
            color={ACCENT_TEXT}
          />
        </View>
        <View className="flex-1" style={styles.bannerTextWrap}>
          <Text className="font-bold" style={styles.bannerTitle}>Your account is protected</Text>
          <Text className="text-[#4F78A0]" style={styles.bannerBody}>{bannerBody}</Text>
        </View>
      </View>

      {/* Sections */}
      {sections.map((section) => (
        <View key={section.key} style={styles.sectionWrap}>
          <Text className="ml-1 text-xs font-semibold tracking-wide text-[#9CA3AF]" style={styles.sectionTitle}>{section.title}</Text>
          <View className="rounded-xl bg-white px-1" style={styles.card}>
            {section.rows.map((row, i) => (
              <TouchableOpacity
                key={row.key}
                className={`${i !== section.rows.length - 1 ? "border-b border-[#F1F2F4] " : ""}flex-row items-center px-3`}
                onPress={row.onPress}
                activeOpacity={0.6}
              >
                <View className="items-center justify-center rounded-xl bg-[#F3F4F6]" style={styles.iconWrap}>
                  <Ionicons name={row.icon} size={moderateScale(18)} color="#374151" />
                </View>

                <View className="mr-2 flex-1" style={styles.rowTextWrap}>
                  <Text className="font-medium text-[#1D1D1D]" style={styles.rowLabel}>{row.label}</Text>
                  {!!row.subtitle && (
                    <Text className="text-[#9CA3AF]" style={styles.rowSubtitle} numberOfLines={2}>
                      {row.subtitle}
                    </Text>
                  )}
                </View>

                {row.rightText && (
                  <Text style={styles.rowRightText}>{row.rightText}</Text>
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
      ))}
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

  banner: {
    flexDirection: "row",
    backgroundColor: ACCENT_LIGHT,
    borderRadius: scale(12),
    padding: scale(16),
    marginTop: verticalScale(8),
    marginBottom: verticalScale(24),
  },

bannerIconWrap: {
  width: scale(32),
  height: scale(32),
  borderRadius: scale(12),
  backgroundColor: "#C7E3FF",
  alignItems: "center",
  justifyContent: "center",
  marginRight: scale(12),
},
  bannerTextWrap: {
    flex: 1,
  },

  bannerTitle: {
    fontSize: moderateScale(14.5),
    fontWeight: "700",
    color: ACCENT_TEXT,
    marginBottom: verticalScale(4),
  },

bannerBody: {
  fontSize: moderateScale(13),
  color: "#4F78A0",
  lineHeight: moderateScale(19),
},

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


  iconWrap: {
    width: scale(36),
    height: scale(36),
    borderRadius: scale(12),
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
});
