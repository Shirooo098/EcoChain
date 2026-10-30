import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Switch,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import Ionicons from "@expo/vector-icons/Ionicons";

const ACCENT = "#2F5D8A";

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
          <Text style={styles.headerTitle}>Two-factor authentication</Text>
          <Text style={styles.headerSubtitle}>Optional extra layer of security</Text>
        </View>
      </View>

      {/* Hero status card */}
      <View style={[styles.card, styles.heroCard]}>
        <View style={[styles.heroIconWrap, isTwoFactorOn && styles.heroIconWrapActive]}>
          <Ionicons
            name="finger-print-outline"
            size={moderateScale(30)}
            color={isTwoFactorOn ? ACCENT : "#8892A2"}
          />
        </View>
        <Text style={styles.heroTitle}>
          {isTwoFactorOn ? "Two-factor is on" : "Two-factor is off"}
        </Text>
        <Text style={styles.heroSubtitle}>
          Add a verification step so only you can access your eco points.
        </Text>
      </View>

      {/* Verification method */}
      <Text style={styles.sectionLabel}>Verification method</Text>
      <View style={styles.card}>
        {/* SMS */}
        <TouchableOpacity
          style={[styles.menuItem, styles.menuItemBorder]}
          onPress={hasPhoneNumber ? undefined : onAddPhoneNumber}
          activeOpacity={hasPhoneNumber ? 1 : 0.6}
          disabled={hasPhoneNumber}
        >
          <View style={styles.textContainer}>
            <Text style={styles.menuLabel}>SMS code</Text>
            {hasPhoneNumber ? (
              <Text style={styles.menuSubtitle}>
                Send codes to{" "}
                <Text style={styles.phoneText}>{phoneNumber}</Text>
              </Text>
            ) : (
              <Text style={styles.menuSubtitleWarning}>
                Add a phone number to enable SMS codes
              </Text>
            )}
          </View>
          <Switch
            value={smsEnabled}
            onValueChange={handleSmsToggle}
            trackColor={{ false: "#D5DCE7", true: ACCENT }}
            thumbColor="#FFFFFF"
          />
        </TouchableOpacity>

        {/* Authenticator */}
        <TouchableOpacity
          style={[styles.menuItem, styles.menuItemBorder]}
          onPress={onSetUpAuthenticator}
          activeOpacity={0.6}
        >
          <View style={styles.textContainer}>
            <Text style={styles.menuLabel}>Authenticator app</Text>
            <Text style={styles.menuSubtitle}>Google Authenticator or Authy</Text>
          </View>
          <Text style={styles.rightText}>
            {authenticatorConfigured ? "Manage" : "Set up"}
          </Text>
          <Ionicons name="chevron-forward" size={moderateScale(16)} color="#B8BEC8" />
        </TouchableOpacity>

        {/* Backup codes */}
        <TouchableOpacity
          style={styles.menuItem}
          onPress={onGenerateBackupCodes}
          activeOpacity={0.6}
        >
          <View style={styles.textContainer}>
            <Text style={styles.menuLabel}>Backup codes</Text>
            <Text style={styles.menuSubtitle}>
              {backupCodesRemaining} single-use recovery codes
            </Text>
          </View>
          <Text style={styles.rightText}>Generate</Text>
          <Ionicons name="chevron-forward" size={moderateScale(16)} color="#B8BEC8" />
        </TouchableOpacity>
      </View>

      {/* Backup method note */}
      <View style={styles.noteCard}>
        <View style={styles.noteIconWrap}>
          <Ionicons name="shield-outline" size={moderateScale(18)} color={ACCENT} />
        </View>
        <View style={styles.noteTextWrap}>
          <Text style={styles.noteTitle}>Keep a backup method</Text>
          <Text style={styles.noteText}>
            If you lose your phone, backup codes are the only way to recover
            your account without visiting the CEMO office.
          </Text>
        </View>
      </View>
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

  heroCard: {
    alignItems: "center",
    paddingVertical: verticalScale(24),
    paddingHorizontal: scale(20),
    marginBottom: verticalScale(18),
  },
  heroIconWrap: {
    width: scale(64),
    height: scale(64),
    borderRadius: scale(18),
    backgroundColor: "#F2F5FA",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: verticalScale(14),
  },
  heroIconWrapActive: { backgroundColor: "#DCE6F4" },
  heroTitle: {
    fontSize: moderateScale(15),
    fontWeight: "700",
    color: "#1A2230",
    marginBottom: verticalScale(6),
  },
  heroSubtitle: {
    fontSize: moderateScale(11),
    lineHeight: moderateScale(16),
    color: "#6B7A90",
    textAlign: "center",
    maxWidth: scale(260),
  },

  sectionLabel: {
    fontSize: moderateScale(11),
    fontWeight: "500",
    color: "#6B7A90",
    marginLeft: scale(4),
    marginBottom: verticalScale(6),
  },

  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: verticalScale(12),
    paddingHorizontal: scale(14),
  },
  menuItemBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#E3E8EF",
  },
  textContainer: { flex: 1, paddingRight: scale(8) },
  menuLabel: { fontSize: moderateScale(13), fontWeight: "600", color: "#1A2230" },
  menuSubtitle: {
    fontSize: moderateScale(11),
    color: "#6B7A90",
    marginTop: verticalScale(2),
  },
  menuSubtitleWarning: {
    fontSize: moderateScale(11),
    color: "#D97706",
    marginTop: verticalScale(2),
  },
  phoneText: { fontWeight: "600", color: ACCENT },
  rightText: {
    fontSize: moderateScale(11),
    color: "#6B7A90",
    marginRight: scale(6),
  },

  noteCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: scale(14),
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "#DDE4EE",
    padding: scale(14),
    marginTop: verticalScale(18),
    marginBottom: verticalScale(34),
  },
  noteIconWrap: {
    width: scale(34),
    height: scale(34),
    borderRadius: scale(9),
    backgroundColor: "#DCE6F4",
    alignItems: "center",
    justifyContent: "center",
    marginRight: scale(12),
  },
  noteTextWrap: { flex: 1 },
  noteTitle: {
    fontSize: moderateScale(13),
    fontWeight: "700",
    color: "#1A2230",
    marginBottom: verticalScale(2),
  },
  noteText: {
    fontSize: moderateScale(11),
    lineHeight: moderateScale(16),
    color: "#6B7A90",
  },
});