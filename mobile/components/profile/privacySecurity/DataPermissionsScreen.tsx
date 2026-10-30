import React, { useCallback, useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Switch,
  Alert,
  AppState,
  Linking,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import Ionicons from "@expo/vector-icons/Ionicons";
import * as Location from "expo-location";
import { useCameraPermissions } from "expo-camera";

const ACCENT = "#2F5D8A";

interface PermissionRow {
  key: string;
  label: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
  value: boolean;
  onChange: (value: boolean) => void;
}

interface DataRow {
  key: string;
  label: string;
  subtitle?: string;
  icon: keyof typeof Ionicons.glyphMap;
  rightText?: string;
  showChevron?: boolean;
  onPress?: () => void;
}

type DataPermissionsScreenProps = {
  onBack?: () => void;
  tabBarHeight?: number;
  onLocationChange?: (granted: boolean) => void;
  onCameraChange?: (granted: boolean) => void;
  dataRetentionPeriod?: string;
  onDownloadData?: () => void;
};

// Shared prompt shown whenever the user tries to turn a permission OFF, or
// requests one that the OS denied — neither platform lets an app revoke its
// own permission, so the only path is the system Settings screen.
function promptOpenSettings(title: string, message: string) {
  Alert.alert(title, message, [
    { text: "Cancel", style: "cancel" },
    { text: "Open Settings", onPress: () => Linking.openSettings() },
  ]);
}

export default function DataPermissionsScreen({
  onBack,
  tabBarHeight = 0,
  onLocationChange,
  onCameraChange,
  dataRetentionPeriod = "24 months",
  onDownloadData,
}: DataPermissionsScreenProps) {
  const insets = useSafeAreaInsets();
  const bottomClearance = insets.bottom + tabBarHeight;

  // Location has no built-in hook like camera does, so its granted state is
  // tracked manually and refreshed on mount + whenever the app returns to
  // the foreground (e.g. after the user visits system Settings).
  const [locationGranted, setLocationGranted] = useState(false);
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const cameraGranted = cameraPermission?.granted ?? false;

  const refreshLocationPermission = useCallback(async () => {
    const { status } = await Location.getForegroundPermissionsAsync();
    const granted = status === "granted";
    setLocationGranted(granted);
    onLocationChange?.(granted);
  }, [onLocationChange]);

  // Initial check on mount. The state update happens in a promise callback
  // (not synchronously in the effect body), and `cancelled` guards against
  // updating after unmount.
  useEffect(() => {
    let cancelled = false;
    Location.getForegroundPermissionsAsync().then(({ status }) => {
      if (cancelled) return;
      const granted = status === "granted";
      setLocationGranted(granted);
      onLocationChange?.(granted);
    });

    return () => {
      cancelled = true;
    };
  }, [onLocationChange]);

  // Re-check both permissions whenever the app comes back to the
  // foreground — this is what picks up a change the user just made in the
  // device Settings app.
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        refreshLocationPermission();
        // Camera permission needs no explicit re-check here — the
        // useCameraPermissions() hook itself re-evaluates when the app
        // regains focus, updating cameraPermission automatically.
      }
    });

    return () => subscription.remove();
  }, [refreshLocationPermission]);

  useEffect(() => {
    if (cameraPermission) {
      onCameraChange?.(cameraPermission.granted);
    }
  }, [cameraPermission, onCameraChange]);

  const handleLocationToggle = async (value: boolean) => {
    if (value) {
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status === "granted") {
        setLocationGranted(true);
        onLocationChange?.(true);
      } else {
        setLocationGranted(false);
        promptOpenSettings(
          "Location permission needed",
          "EcoLekta uses your location to find nearby kiosks and set pickup addresses. You can enable it in your device Settings.",
        );
      }
    } else {
      // Can't revoke at the OS level from inside the app — the switch will
      // snap back to its real (still-granted) state since we don't change
      // locationGranted here.
      promptOpenSettings(
        "Turn off location access",
        "To revoke location access, disable it for EcoLekta in your device Settings.",
      );
    }
  };

  const handleCameraToggle = async (value: boolean) => {
    if (value) {
      const result = await requestCameraPermission();

      if (!result.granted) {
        promptOpenSettings(
          "Camera permission needed",
          "EcoLekta uses your camera to scan kiosk QR codes and upload waste photos. You can enable it in your device Settings.",
        );
      }
    } else {
      promptOpenSettings(
        "Turn off camera access",
        "To revoke camera access, disable it for EcoLekta in your device Settings.",
      );
    }
  };

  const permissionRows: PermissionRow[] = [
    {
      key: "location",
      label: "Location",
      subtitle: "Find nearby kiosks and set pickup addresses",
      icon: "location-outline",
      value: locationGranted,
      onChange: handleLocationToggle,
    },
    {
      key: "camera",
      label: "Camera",
      subtitle: "Scan kiosk QR codes and upload waste photos",
      icon: "camera-outline",
      value: cameraGranted,
      onChange: handleCameraToggle,
    },
  ];

  const dataRows: DataRow[] = [
    {
      key: "download",
      label: "Download my data",
      subtitle: "Get a copy of your deposits and redemptions",
      icon: "download-outline",
      showChevron: true,
      onPress: onDownloadData,
    },
    {
      key: "retention",
      label: "Data retention",
      icon: "server-outline",
      rightText: dataRetentionPeriod,
      showChevron: false,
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
          <Text style={styles.headerTitle}>Data & permissions</Text>
          <Text style={styles.headerSubtitle}>What EcoLekta can access</Text>
        </View>
      </View>

      {/* App permissions */}
      <Text style={styles.sectionLabel}>App permissions</Text>
      <View style={styles.card}>
        {permissionRows.map((row, i) => {
          const isLast = i === permissionRows.length - 1;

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

      {/* Your data */}
      <Text style={[styles.sectionLabel, styles.sectionGap]}>Your data</Text>
      <View style={styles.card}>
        {dataRows.map((row, i) => {
          const isLast = i === dataRows.length - 1;

          return (
            <TouchableOpacity
              key={row.key}
              style={[styles.menuItem, !isLast && styles.menuItemBorder]}
              onPress={row.onPress}
              activeOpacity={row.onPress ? 0.6 : 1}
              disabled={!row.onPress}
            >
              <Ionicons
                name={row.icon}
                size={moderateScale(18)}
                color="#3C4350"
                style={styles.menuIcon}
              />
              <View style={styles.textContainer}>
                <Text style={styles.menuLabel}>{row.label}</Text>
                {!!row.subtitle && (
                  <Text style={styles.menuSubtitle} numberOfLines={2}>
                    {row.subtitle}
                  </Text>
                )}
              </View>
              {!!row.rightText && (
                <Text style={styles.rightText}>{row.rightText}</Text>
              )}
              {row.showChevron && (
                <Ionicons
                  name="chevron-forward"
                  size={moderateScale(16)}
                  color="#B8BEC8"
                />
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Info banner */}
      <View style={styles.infoBanner}>
        <View style={styles.infoIconWrap}>
          <Ionicons
            name="shield-checkmark-outline"
            size={moderateScale(18)}
            color={ACCENT}
          />
        </View>
        <View style={styles.infoTextWrap}>
          <Text style={styles.infoTitle}>How your data is used</Text>
          <Text style={styles.infoBody}>
            Deposit records are shared with the City Environmental Management
            Office for environmental reporting. Personal details are never sold
            to third parties.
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
  rightText: {
    fontSize: moderateScale(11),
    color: "#6B7A90",
    marginRight: scale(6),
  },

  infoBanner: {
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
  infoIconWrap: {
    width: scale(34),
    height: scale(34),
    borderRadius: scale(9),
    backgroundColor: "#DCE6F4",
    alignItems: "center",
    justifyContent: "center",
    marginRight: scale(12),
  },
  infoTextWrap: { flex: 1 },
  infoTitle: {
    fontSize: moderateScale(13),
    fontWeight: "700",
    color: "#1A2230",
    marginBottom: verticalScale(2),
  },
  infoBody: {
    fontSize: moderateScale(11),
    lineHeight: moderateScale(16),
    color: "#6B7A90",
  },
});