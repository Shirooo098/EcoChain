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

export interface LinkedAccountsScreenProps {
  onBack?: () => void;
  googleConnected: boolean;
  googleEmail?: string;
  onConnectGoogle?: () => void;
  onDisconnectGoogle?: () => void;
  connecting?: boolean; // disables the button while a link/unlink request is in flight
  primaryEmail?: string;
  loading?: boolean;
  error?: string | null;
}

export default function LinkedAccountsScreen({
  onBack,
  googleConnected,
  googleEmail,
  onConnectGoogle,
  onDisconnectGoogle,
  connecting = false,
  primaryEmail = "",
  loading = false,
  error = null,
}: LinkedAccountsScreenProps) {
  const insets = useSafeAreaInsets();

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: insets.top + verticalScale(6),
          paddingBottom: insets.bottom + verticalScale(24),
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
          <Text style={styles.headerTitle}>Linked accounts</Text>
          <Text style={styles.headerSubtitle}>Faster sign-in options</Text>
        </View>
      </View>

      {/* Info banner */}
      <View style={styles.infoBanner}>
        <View style={styles.infoIconWrap}>
          <Ionicons name="link" size={moderateScale(16)} color="#2F5D8A" />
        </View>
        <Text style={styles.infoText}>
          Linking an account lets you sign in without a password. Your EcoLekta
          points and history stay the same.
        </Text>
      </View>

      {!!error && (
        <View style={styles.errorBanner}>
          <Ionicons
            name="alert-circle-outline"
            size={moderateScale(15)}
            color="#D93A3A"
            style={{ marginRight: scale(8) }}
          />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {/* Providers */}
      <Text style={styles.sectionLabel}>Connected accounts</Text>
      <View style={[styles.card, styles.row]}>
        <View style={styles.iconBox}>
          <Ionicons name="logo-google" size={moderateScale(18)} color="#4285F4" />
        </View>

        <View style={styles.textWrap}>
          <Text style={styles.label}>Google</Text>
          <Text style={styles.detail} numberOfLines={1}>
            {loading
              ? "Checking..."
              : googleConnected
                ? googleEmail
                : "Not connected"}
          </Text>
        </View>

        <TouchableOpacity
          style={[
            styles.actionBtn,
            googleConnected ? styles.actionBtnOutline : styles.actionBtnDark,
            (connecting || loading) && { opacity: 0.6 },
          ]}
          onPress={googleConnected ? onDisconnectGoogle : onConnectGoogle}
          disabled={connecting || loading}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel={
            googleConnected ? "Disconnect Google" : "Connect Google"
          }
        >
          <Text
            style={[
              styles.actionText,
              { color: googleConnected ? "#3C4350" : "#FFFFFF" },
            ]}
          >
            {connecting ? "..." : googleConnected ? "Disconnect" : "Connect"}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Primary sign-in */}
      <Text style={[styles.sectionLabel, styles.sectionGap]}>Primary sign-in</Text>
      <View style={[styles.card, styles.row]}>
        <View style={styles.iconBox}>
          <Ionicons name="at" size={moderateScale(18)} color="#3C4350" />
        </View>

        <View style={styles.textWrap}>
          <Text style={styles.label}>Email & password</Text>
          {!!primaryEmail && (
            <Text style={styles.detail} numberOfLines={1}>
              {primaryEmail}
            </Text>
          )}
        </View>

        <View style={styles.primaryBadge}>
          <Text style={styles.primaryBadgeText}>Primary</Text>
        </View>
        <Text style={styles.activeText}>Active</Text>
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
  },

  infoBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: scale(14),
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "#DDE4EE",
    padding: scale(14),
    marginBottom: verticalScale(18),
  },
  infoIconWrap: {
    width: scale(34),
    height: scale(34),
    borderRadius: scale(9),
    backgroundColor: "#DCE6F4",
    alignItems: "center",
    justifyContent: "center",
    marginRight: scale(12),
  },
  infoText: {
    flex: 1,
    fontSize: moderateScale(11),
    lineHeight: moderateScale(16),
    color: "#6B7A90",
  },

  errorBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FDEDEC",
    borderRadius: scale(14),
    padding: scale(12),
    marginBottom: verticalScale(14),
  },
  errorText: { flex: 1, fontSize: moderateScale(12), color: "#C0392B" },

  sectionLabel: {
    fontSize: moderateScale(11),
    fontWeight: "500",
    color: "#6B7A90",
    marginLeft: scale(4),
    marginBottom: verticalScale(6),
  },
  sectionGap: { marginTop: verticalScale(18) },

  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: verticalScale(12),
    paddingHorizontal: scale(14),
  },
  iconBox: {
    width: scale(34),
    height: scale(34),
    borderRadius: scale(9),
    backgroundColor: "#F2F5FA",
    alignItems: "center",
    justifyContent: "center",
    marginRight: scale(12),
  },
  textWrap: { flex: 1, paddingRight: scale(8) },
  label: { fontSize: moderateScale(13), fontWeight: "600", color: "#1A2230" },
  detail: {
    fontSize: moderateScale(11),
    color: "#6B7A90",
    marginTop: verticalScale(2),
  },

  actionBtn: {
    borderRadius: 999,
    paddingHorizontal: scale(14),
    paddingVertical: verticalScale(7),
  },
  actionBtnDark: { backgroundColor: "#141D2B" },
  actionBtnOutline: {
    backgroundColor: "#FFFFFF",
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "#C9D2DF",
  },
  actionText: { fontSize: moderateScale(12), fontWeight: "600" },

  primaryBadge: {
    backgroundColor: "#DCE6F4",
    borderRadius: 999,
    paddingVertical: verticalScale(3),
    paddingHorizontal: scale(8),
    marginRight: scale(8),
  },
  primaryBadgeText: {
    fontSize: moderateScale(10.5),
    fontWeight: "600",
    color: "#2F5D8A",
  },
  activeText: { fontSize: moderateScale(11), color: "#6B7A90" },
});