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
      style={styles.screen}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top, paddingBottom: insets.bottom + verticalScale(24) },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={onBack} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={moderateScale(20)} color="#1D1D1D" />
        </TouchableOpacity>
        <View>
          <Text style={styles.headerTitle}>Linked Accounts</Text>
          <Text style={styles.headerSubtitle}>Faster sign-in options</Text>
        </View>
      </View>

      {/* Info banner */}
      <View style={styles.infoBanner}>
        <Ionicons name="link" size={moderateScale(16)} color="#3B82F6" style={styles.infoIcon} />
        <Text style={styles.infoText}>
          Linking an account lets you sign in without a password. Your EcoChain points and
          history stay the same.
        </Text>
      </View>

      {error && (
        <View style={styles.errorBanner}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {/* Google */}
      <View style={styles.providerList}>
        <View style={styles.providerRow}>
          <View style={[styles.providerIconWrap, { backgroundColor: "#F3F4F6" }]}>
            <Ionicons name="logo-google" size={moderateScale(20)} color="#4285F4" />
          </View>

          <View style={styles.providerTextWrap}>
            <Text style={styles.providerLabel}>Google</Text>
            <Text style={styles.providerDetail}>
              {loading ? "Checking..." : googleConnected ? googleEmail : "Not connected"}
            </Text>
          </View>

          <TouchableOpacity
            style={[styles.actionBtn, googleConnected ? styles.actionBtnOutline : styles.actionBtnFilled]}
            onPress={googleConnected ? onDisconnectGoogle : onConnectGoogle}
            disabled={connecting || loading}
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.actionBtnText,
                googleConnected ? styles.actionBtnTextOutline : styles.actionBtnTextFilled,
              ]}
            >
              {connecting ? "..." : googleConnected ? "Disconnect" : "Connect"}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Primary sign-in */}
      <Text style={styles.sectionTitle}>PRIMARY SIGN-IN</Text>
      <View style={styles.primaryRow}>
        <View style={styles.primaryIconWrap}>
          <Ionicons name="at" size={moderateScale(18)} color="#6B7280" />
        </View>

        <View style={styles.providerTextWrap}>
          <Text style={styles.providerLabel}>Email &amp; Password</Text>
          {!!primaryEmail && <Text style={styles.providerDetail}>{primaryEmail}</Text>}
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
  screen: { flex: 1, backgroundColor: "#F5F6F5" },
  content: { paddingHorizontal: scale(20) },
  header: { flexDirection: "row", alignItems: "center", paddingVertical: verticalScale(14) },
  backButton: {
    width: scale(36), height: scale(36), borderRadius: scale(18),
    alignItems: "center", justifyContent: "center", marginRight: scale(12),
  },
  headerTitle: { fontSize: moderateScale(18), fontWeight: "700", color: "#1D1D1D" },
  headerSubtitle: { fontSize: moderateScale(13), color: "#9CA3AF", marginTop: verticalScale(2) },
  infoBanner: {
    flexDirection: "row", alignItems: "flex-start", backgroundColor: "#EAF2FC",
    borderRadius: scale(14), padding: scale(14), marginTop: verticalScale(8), marginBottom: verticalScale(14),
  },
  infoIcon: { marginRight: scale(8), marginTop: verticalScale(1) },
  infoText: { flex: 1, fontSize: moderateScale(13), color: "#2F6FAE", lineHeight: moderateScale(18) },
  errorBanner: {
    backgroundColor: "#FDEDEC", borderRadius: scale(14), padding: scale(12), marginBottom: verticalScale(14),
  },
  errorText: { fontSize: moderateScale(13), color: "#C0392B" },
  providerList: { marginBottom: verticalScale(20), gap: verticalScale(10) },
  providerRow: {
    flexDirection: "row", alignItems: "center", backgroundColor: "#fff",
    borderRadius: scale(16), padding: scale(14),
    ...Platform.select({
      ios: { shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 6, shadowOffset: { width: 0, height: 2 } },
      android: { elevation: 1 },
    }),
  },
  providerIconWrap: {
    width: scale(40), height: scale(40), borderRadius: scale(20),
    alignItems: "center", justifyContent: "center", marginRight: scale(12),
  },
  providerTextWrap: { flex: 1 },
  providerLabel: { fontSize: moderateScale(15), fontWeight: "700", color: "#1D1D1D", marginBottom: verticalScale(2) },
  providerDetail: { fontSize: moderateScale(12.5), color: "#9CA3AF" },
  actionBtn: { paddingHorizontal: scale(16), paddingVertical: verticalScale(8), borderRadius: scale(10) },
  actionBtnFilled: { backgroundColor: "#1D1D1D" },
  actionBtnOutline: { backgroundColor: "#F3F4F6" },
  actionBtnText: { fontSize: moderateScale(13), fontWeight: "700" },
  actionBtnTextFilled: { color: "#FFFFFF" },
  actionBtnTextOutline: { color: "#374151" },
  sectionTitle: {
    fontSize: moderateScale(12), fontWeight: "600", color: "#9CA3AF",
    letterSpacing: 0.5, marginBottom: verticalScale(8), marginLeft: scale(4),
  },
  primaryRow: {
    flexDirection: "row", alignItems: "center", backgroundColor: "#fff",
    borderRadius: scale(16), padding: scale(14),
    ...Platform.select({
      ios: { shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 6, shadowOffset: { width: 0, height: 2 } },
      android: { elevation: 1 },
    }),
  },
  primaryIconWrap: {
    width: scale(40), height: scale(40), borderRadius: scale(20),
    backgroundColor: "#F3F4F6", alignItems: "center", justifyContent: "center", marginRight: scale(12),
  },
  primaryBadge: {
    backgroundColor: "#EAFBF0", borderRadius: scale(10),
    paddingVertical: verticalScale(4), paddingHorizontal: scale(8), marginRight: scale(8),
  },
  primaryBadgeText: { fontSize: moderateScale(11.5), fontWeight: "700", color: "#16A34A" },
  activeText: { fontSize: moderateScale(12.5), color: "#9CA3AF" },
});