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
      subtitle: "Use Face ID or fingerprint to open EcoChain",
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
      style={styles.screen}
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
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={onBack}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={moderateScale(20)} color="#1D1D1D" />
        </TouchableOpacity>
        <View>
          <Text style={styles.headerTitle}>Security</Text>
          <Text style={styles.headerSubtitle}>Protect access to your wallet</Text>
        </View>
      </View>

      {/* Sign-in protection */}
      <Text style={styles.sectionTitle}>SIGN-IN PROTECTION</Text>
      <View style={styles.card}>
        {toggleRows.map((row, i) => (
          <View
            key={row.key}
            style={[styles.row, i !== toggleRows.length - 1 && styles.rowBorder]}
          >
            <View style={styles.iconWrap}>
              <Ionicons name={row.icon} size={moderateScale(18)} color="#374151" />
            </View>

            <View style={styles.rowTextWrap}>
              <Text style={styles.rowLabel}>{row.label}</Text>
              <Text style={styles.rowSubtitle} numberOfLines={2}>
                {row.subtitle}
              </Text>
            </View>

            <Switch
              value={row.value}
              onValueChange={row.onChange}
              trackColor={{ false: "#E5E7EB", true: ACCENT }}
              thumbColor="#fff"
            />
          </View>
        ))}
      </View>

      {/* Recent security activity — only rendered once data has actually
          arrived (recentActivity !== undefined), with an explicit empty
          state rather than silently showing nothing or fake data. */}
      {recentActivity !== undefined && (
        <>
          <Text style={styles.sectionTitle}>RECENT SECURITY ACTIVITY</Text>
          {recentActivity.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyText}>No recent activity to show.</Text>
            </View>
          ) : (
            <View style={styles.card}>
              {recentActivity.map((activity, i) => (
                <View
                  key={activity.key}
                  style={[
                    styles.activityRow,
                    i !== recentActivity.length - 1 && styles.rowBorder,
                  ]}
                >
                  <Text style={styles.activityLabel}>{activity.label}</Text>
                  <Text style={styles.activityTimestamp}>{activity.timestamp}</Text>
                </View>
              ))}
            </View>
          )}
        </>
      )}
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

  sectionTitle: {
    fontSize: moderateScale(12),
    fontWeight: "600",
    color: "#9CA3AF",
    letterSpacing: 0.5,
    marginTop: verticalScale(8),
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

  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: "#F1F2F4",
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

  activityRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: verticalScale(16),
    paddingHorizontal: scale(12),
  },

  activityLabel: {
    fontSize: moderateScale(15),
    fontWeight: "700",
    color: "#1D1D1D",
  },

  activityTimestamp: {
    fontSize: moderateScale(13),
    color: "#9CA3AF",
  },

  emptyCard: {
    backgroundColor: "#fff",
    borderRadius: scale(12),
    paddingVertical: verticalScale(24),
    alignItems: "center",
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

  emptyText: {
    fontSize: moderateScale(13.5),
    color: "#9CA3AF",
  },
});