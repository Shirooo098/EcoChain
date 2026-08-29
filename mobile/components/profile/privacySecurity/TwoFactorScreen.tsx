import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Platform,
  Switch,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import Ionicons from "@expo/vector-icons/Ionicons";

const ACCENT = "#6FA8DC";
const INFO_LIGHT = "#DCEEFF";
const INFO_ACCENT = "#4F82B3";
const INFO_ICON_BG = "#C7E3FF";

type TwoFactorScreenProps = {
  onBack?: () => void;
  tabBarHeight?: number;
  initialSmsEnabled?: boolean;
  // No hardcoded fallback — undefined/empty genuinely means "no phone
  // number on file," which changes the row's behavior below rather than
  // silently showing a fake number.
  phoneNumber?: string;
  authenticatorConfigured?: boolean;
  backupCodesRemaining?: number;
  onSmsChange?: (value: boolean) => void;
  onSetUpAuthenticator?: () => void;
  onGenerateBackupCodes?: () => void;
  onAddPhoneNumber?: () => void;
};

export default function TwoFactorScreen({
  onBack,
  tabBarHeight = 0,
  initialSmsEnabled = false,
  phoneNumber,
  authenticatorConfigured = false,
  backupCodesRemaining = 10,
  onSmsChange,
  onSetUpAuthenticator,
  onGenerateBackupCodes,
  onAddPhoneNumber,
}: TwoFactorScreenProps) {
  const insets = useSafeAreaInsets();
  const bottomClearance = insets.bottom + tabBarHeight;

  const [smsEnabled, setSmsEnabled] = useState(initialSmsEnabled);
  const hasPhoneNumber = !!phoneNumber;

  const isTwoFactorOn = smsEnabled || authenticatorConfigured;

  const handleSmsToggle = (value: boolean) => {
    // Can't enable SMS codes with nowhere to send them — route to adding a
    // phone number instead of silently flipping the switch on.
    if (value && !hasPhoneNumber) {
      onAddPhoneNumber?.();
      return;
    }
    setSmsEnabled(value);
    onSmsChange?.(value);
  };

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
          <Text className="font-bold text-[#1D1D1D]" style={styles.headerTitle}>Two-Factor Authentication</Text>
          <Text className="text-[#9CA3AF]" style={styles.headerSubtitle}>Optional extra layer of security</Text>
        </View>
      </View>

      {/* Hero status card */}
      <View className="items-center rounded-xl bg-white" style={styles.heroCard}>
        <View
          className="items-center justify-center rounded-xl" style={[styles.heroIconWrap, isTwoFactorOn && styles.heroIconWrapActive]}
        >
          <Ionicons
            name="finger-print-outline"
            size={moderateScale(32)}
            color={isTwoFactorOn ? ACCENT : "#9CA3AF"}
          />
        </View>
        <Text className="font-bold text-[#1D1D1D]" style={styles.heroTitle}>
          {isTwoFactorOn ? "Two-factor is on" : "Two-factor is off"}
        </Text>
        <Text className="text-center text-[#9CA3AF]" style={styles.heroSubtitle}>
          Add a verification step so only you can access your eco points.
        </Text>
      </View>

      {/* Verification method */}
      <Text className="ml-1 text-xs font-semibold tracking-wide text-[#9CA3AF]" style={styles.sectionTitle}>VERIFICATION METHOD</Text>
      <View className="rounded-xl bg-white px-1" style={styles.card}>
        <TouchableOpacity
          className="flex-row items-center border-b border-[#F1F2F4] px-3"
          onPress={hasPhoneNumber ? undefined : onAddPhoneNumber}
          activeOpacity={hasPhoneNumber ? 1 : 0.6}
          disabled={hasPhoneNumber}
        >
          <View className="mr-2 flex-1" style={styles.rowTextWrap}>
            <Text className="font-bold text-[#1D1D1D]" style={styles.rowLabel}>SMS code</Text>
            {hasPhoneNumber ? (
              <Text style={styles.rowSubtitle}>
                Send codes to{" "}
                <Text className="font-semibold text-[#4F82B3]">{phoneNumber}</Text>
              </Text>
            ) : (
              <Text style={styles.rowSubtitleMuted}>
                Add a phone number to enable SMS codes
              </Text>
            )}
          </View>
          <Switch
            value={smsEnabled}
            onValueChange={handleSmsToggle}
            trackColor={{ false: "#E5E7EB", true: ACCENT }}
            thumbColor="#fff"
          />
        </TouchableOpacity>

        <TouchableOpacity
          className="flex-row items-center border-b border-[#F1F2F4] px-3"
          onPress={onSetUpAuthenticator}
          activeOpacity={0.6}
        >
          <View className="mr-2 flex-1" style={styles.rowTextWrap}>
            <Text className="font-bold text-[#1D1D1D]" style={styles.rowLabel}>Authenticator app</Text>
            <Text style={styles.rowSubtitle}>Google Authenticator or Authy</Text>
          </View>
          <Text style={styles.rowRightText}>
            {authenticatorConfigured ? "Manage" : "Set up"}
          </Text>
          <Ionicons name="chevron-forward" size={moderateScale(18)} color="#B0B6BE" />
        </TouchableOpacity>

        <TouchableOpacity
          className="flex-row items-center px-3"
          onPress={onGenerateBackupCodes}
          activeOpacity={0.6}
        >
          <View className="mr-2 flex-1" style={styles.rowTextWrap}>
            <Text className="font-bold text-[#1D1D1D]" style={styles.rowLabel}>Backup codes</Text>
            <Text style={styles.rowSubtitle}>
              {backupCodesRemaining} single-use recovery codes
            </Text>
          </View>
          <Text style={styles.rowRightText}>Generate</Text>
          <Ionicons name="chevron-forward" size={moderateScale(18)} color="#B0B6BE" />
        </TouchableOpacity>
      </View>

      {/* Backup method warning */}
      <View className="flex-row rounded-xl" style={styles.warningBox}>
        <Ionicons
          name="shield-outline"
          size={moderateScale(16)}
          color={INFO_ACCENT}
          style={styles.warningIcon}
        />
        <View className="flex-1">
          <Text className="font-bold" style={styles.warningTitle}>Keep a backup method</Text>
          <Text className="text-[#4F82A0]" style={styles.warningText}>
            If you lose your phone, backup codes are the only way to recover
            your account without visiting the CEMO office.
          </Text>
        </View>
      </View>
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
    fontSize: moderateScale(17),
    fontWeight: "700",
    color: "#1D1D1D",
  },

  headerSubtitle: {
    fontSize: moderateScale(13),
    color: "#9CA3AF",
    marginTop: verticalScale(2),
  },

  heroCard: {
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: scale(12),
    paddingVertical: verticalScale(28),
    paddingHorizontal: scale(20),
    marginTop: verticalScale(8),
    marginBottom: verticalScale(24),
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

  heroIconWrap: {
    width: scale(68),
    height: scale(68),
    borderRadius: scale(12),
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: verticalScale(16),
  },

  heroIconWrapActive: {
    backgroundColor: INFO_ICON_BG,
  },

  heroTitle: {
    fontSize: moderateScale(17),
    fontWeight: "700",
    color: "#1D1D1D",
    marginBottom: verticalScale(8),
  },

  heroSubtitle: {
    fontSize: moderateScale(13),
    color: "#9CA3AF",
    textAlign: "center",
    lineHeight: moderateScale(19),
    maxWidth: scale(260),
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

  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: verticalScale(14),
    paddingHorizontal: scale(12),
  },


  rowTextWrap: {
    flex: 1,
    marginRight: scale(8),
  },

  rowLabel: {
    fontSize: moderateScale(15),
    fontWeight: "700",
    color: "#1D1D1D",
    marginBottom: verticalScale(2),
  },

  rowSubtitle: {
    fontSize: moderateScale(12.5),
    color: "#9CA3AF",
  },

  rowSubtitleMuted: {
    fontSize: moderateScale(12.5),
    color: "#D97706",
  },


  rowRightText: {
    fontSize: moderateScale(13),
    color: "#9CA3AF",
    marginRight: scale(6),
  },

  warningBox: {
    flexDirection: "row",
    backgroundColor: INFO_LIGHT,
    borderRadius: scale(12),
    padding: scale(14),
    marginBottom: verticalScale(34),
  },

  warningIcon: {
    marginRight: scale(10),
    marginTop: verticalScale(2),
  },

  warningTitle: {
    fontSize: moderateScale(13.5),
    fontWeight: "700",
    color: INFO_ACCENT,
    marginBottom: verticalScale(4),
  },

  warningText: {
    fontSize: moderateScale(12.5),
    color: INFO_ACCENT,
    lineHeight: moderateScale(18),
  },
});
