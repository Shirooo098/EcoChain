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

interface ToggleRow {
  key: string;
  label: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
  value: boolean;
  onChange: (value: boolean) => void;
}

interface ActivityRow {
  key: string;
  label: string;
  timestamp: string;
}

type SecurityScreenProps = {
  onBack?: () => void;
  tabBarHeight?: number;
  initialBiometricUnlock?: boolean;
  initialLoginAlerts?: boolean;
  onBiometricChange?: (value: boolean) => void;
  onLoginAlertsChange?: (value: boolean) => void;
  // Undefined = "not loaded yet" (renders nothing extra). Empty array =
  // "loaded, genuinely nothing to show" (renders the empty state below).
  // No default here — a real screen should never silently fall back to
  // fake placeholder rows.
  recentActivity?: ActivityRow[];
};

export default function SecurityScreen({
  onBack,
  tabBarHeight = 0,
  initialBiometricUnlock = true,
  initialLoginAlerts = true,
  onBiometricChange,
  onLoginAlertsChange,
  recentActivity,
}: SecurityScreenProps) {
  const insets = useSafeAreaInsets();
  const bottomClearance = insets.bottom + tabBarHeight;

  const [biometricUnlock, setBiometricUnlock] = useState(initialBiometricUnlock);
  const [loginAlerts, setLoginAlerts] = useState(initialLoginAlerts);

  const toggleRows: ToggleRow[] = [
    {
      key: "biometric",
      label: "Biometric unlock",
      subtitle: "Use Face ID or fingerprint to open EcoLekta",
      icon: "finger-print-outline",
      value: biometricUnlock,
      onChange: (value) => {
        setBiometricUnlock(value);
        onBiometricChange?.(value);
      },
    },
    {
      key: "login-alerts",
      label: "Login alerts",
      subtitle: "Notify me about sign-ins from new devices",
      icon: "shield-outline",
      value: loginAlerts,
      onChange: (value) => {
        setLoginAlerts(value);
        onLoginAlertsChange?.(value);
      },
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
          <Text style={styles.headerTitle}>Security</Text>
          <Text style={styles.headerSubtitle}>Protect access to your wallet</Text>
        </View>
      </View>

      {/* Sign-in protection */}
      <Text style={styles.sectionLabel}>Sign-in protection</Text>
      <View style={styles.card}>
        {toggleRows.map((row, i) => {
          const isLast = i === toggleRows.length - 1;

          return (
            <View
              key={row.key}
              style={[styles.menuItem, !isLast && styles.menuItemBorder]}
            >
              <Ionicons
                name={row.icon}
                size={moderateScale(18)}
                color="#3C4350"
                style={styles.menuIcon}
              />
              <View style={styles.textContainer}>
                <Text style={styles.menuLabel}>{row.label}</Text>
                <Text style={styles.menuSubtitle} numberOfLines={2}>
                  {row.subtitle}
                </Text>
              </View>
              <Switch
                value={row.value}
                onValueChange={row.onChange}
                trackColor={{ false: "#D5DCE7", true: ACCENT }}
                thumbColor="#FFFFFF"
              />
            </View>
          );
        })}
      </View>

      {/* Recent security activity — only rendered once data has actually
          arrived (recentActivity !== undefined), with an explicit empty
          state rather than silently showing nothing or fake data. */}
      {recentActivity !== undefined && (
        <>
          <Text style={[styles.sectionLabel, styles.sectionGap]}>
            Recent security activity
          </Text>
          {recentActivity.length === 0 ? (
            <View style={[styles.card, styles.emptyCard]}>
              <Text style={styles.emptyText}>No recent activity to show.</Text>
            </View>
          ) : (
            <View style={styles.card}>
              {recentActivity.map((activity, i) => {
                const isLast = i === recentActivity.length - 1;

                return (
                  <View
                    key={activity.key}
                    style={[styles.activityRow, !isLast && styles.menuItemBorder]}
                  >
                    <Text style={styles.activityLabel}>{activity.label}</Text>
                    <Text style={styles.activityTimestamp}>
                      {activity.timestamp}
                    </Text>
                  </View>
                );
              })}
            </View>
          )}
        </>
      )}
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

  sectionLabel: {
    fontSize: moderateScale(11),
    fontWeight: "500",
    color: "#6B7A90",
    marginLeft: scale(4),
    marginBottom: verticalScale(6),
  },
  sectionGap: { marginTop: verticalScale(18) },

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

  activityRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: verticalScale(13),
    paddingHorizontal: scale(14),
  },
  activityLabel: { fontSize: moderateScale(13), fontWeight: "600", color: "#1A2230" },
  activityTimestamp: { fontSize: moderateScale(11), color: "#6B7A90" },

  emptyCard: {
    alignItems: "center",
    paddingVertical: verticalScale(24),
  },
  emptyText: { fontSize: moderateScale(12), color: "#6B7A90" },
});