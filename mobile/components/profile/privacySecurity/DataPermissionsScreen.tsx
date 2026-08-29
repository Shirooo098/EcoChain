import React, { useCallback, useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Platform,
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

const ACCENT = "#6FA8DC";
const INFO_ACCENT = "#4F82B3";
const INFO_LIGHT = "#DCEEFF";
const INFO_ICON_BG = "#C7E3FF";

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

  useEffect(() => {
    refreshLocationPermission();
  }, [refreshLocationPermission]);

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
          "EcoChain uses your location to find nearby kiosks and set pickup addresses. You can enable it in your device Settings.",
        );
      }
    } else {
      // Can't revoke at the OS level from inside the app — the switch will
      // snap back to its real (still-granted) state since we don't change
      // locationGranted here.
      promptOpenSettings(
        "Turn off location access",
        "To revoke location access, disable it for EcoChain in your device Settings.",
      );
    }
  };

  const handleCameraToggle = async (value: boolean) => {
    if (value) {
      const result = await requestCameraPermission();
      if (!result.granted) {
        promptOpenSettings(
          "Camera permission needed",
          "EcoChain uses your camera to scan kiosk QR codes and upload waste photos. You can enable it in your device Settings.",
        );
      }
    } else {
      promptOpenSettings(
        "Turn off camera access",
        "To revoke camera access, disable it for EcoChain in your device Settings.",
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
          <Text className="font-bold text-[#1D1D1D]" style={styles.headerTitle}>Data & Permissions</Text>
          <Text className="text-[#9CA3AF]" style={styles.headerSubtitle}>What EcoChain can access</Text>
        </View>
      </View>

      {/* App permissions */}
      <Text className="ml-1 text-xs font-semibold tracking-wide text-[#9CA3AF]" style={styles.sectionTitle}>APP PERMISSIONS</Text>
      <View className="rounded-xl bg-white px-1" style={styles.card}>
        {permissionRows.map((row, i) => (
          <View
            key={row.key}
            className={`${i !== permissionRows.length - 1 ? "border-b border-[#F1F2F4] " : ""}flex-row items-center px-3`}
          >
            <View className="items-center justify-center rounded-xl bg-[#F3F4F6]" style={styles.iconWrap}>
              <Ionicons name={row.icon} size={moderateScale(18)} color="#374151" />
            </View>

            <View className="mr-2 flex-1" style={styles.rowTextWrap}>
              <Text className="font-medium text-[#1D1D1D]" style={styles.rowLabel}>{row.label}</Text>
              <Text className="text-[#9CA3AF]" style={styles.rowSubtitle} numberOfLines={2}>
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

      {/* Your data */}
      <Text className="ml-1 text-xs font-semibold tracking-wide text-[#9CA3AF]" style={styles.sectionTitle}>YOUR DATA</Text>
      <View className="rounded-xl bg-white px-1" style={styles.card}>
        {dataRows.map((row, i) => (
          <TouchableOpacity
            key={row.key}
            className={`${i !== dataRows.length - 1 ? "border-b border-[#F1F2F4] " : ""}flex-row items-center px-3`}
            onPress={row.onPress}
            activeOpacity={row.onPress ? 0.6 : 1}
            disabled={!row.onPress}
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
            {row.showChevron && (
              <Ionicons
                name="chevron-forward"
                size={moderateScale(18)}
                color="#B0B6BE"
              />
            )}
          </TouchableOpacity>
        ))}
      </View>

      {/* Info banner */}
      <View className="flex-row rounded-xl" style={styles.infoBanner}>
        <View className="items-center justify-center rounded-xl bg-[#C7E3FF]" style={styles.infoIconWrap}>
          <Ionicons
            name="shield-checkmark-outline"
            size={moderateScale(18)}
            color={INFO_ACCENT}
          />
        </View>
        <View className="flex-1" style={styles.infoTextWrap}>
          <Text className="font-bold" style={styles.infoTitle}>How your data is used</Text>
          <Text className="text-[#4B78A8]" style={styles.infoBody}>
            Deposit records are shared with the City Environmental
            Management Office for environmental reporting. Personal details
            are never sold to third parties.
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

  infoBanner: {
    flexDirection: "row",
    backgroundColor: INFO_LIGHT,
    borderRadius: scale(12),
    padding: scale(16),
    marginBottom: verticalScale(34),
  },

  infoIconWrap: {
    width: scale(32),
    height: scale(32),
    borderRadius: scale(12),
    backgroundColor: INFO_ICON_BG,
    alignItems: "center",
    justifyContent: "center",
    marginRight: scale(12),
  },

  infoTextWrap: {
    flex: 1,
  },

  infoTitle: {
    fontSize: moderateScale(14.5),
    fontWeight: "700",
    color: INFO_ACCENT,
    marginBottom: verticalScale(4),
  },

  infoBody: {
    fontSize: moderateScale(13),
    color: "#4B78A8",
    lineHeight: moderateScale(19),
  },
});
