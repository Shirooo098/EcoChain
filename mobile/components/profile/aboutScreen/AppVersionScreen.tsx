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

interface BuildInfoRow {
  key: string;
  label: string;
  value: string;
  highlight?: boolean;
}

type AppVersionScreenProps = {
  onBack?: () => void;
  tabBarHeight?: number;
  version?: string;
  build?: string;
  releaseDate?: string;
  aiModel?: string;
  environment?: string;
  isLatestVersion?: boolean;
};

const ACCENT = "#6FA8DC";
const ACCENT_TEXT = "#4F82B3";


export default function AppVersionScreen({
  onBack,
  tabBarHeight = 0,
  version = "2.4.1",
  build = "3120",
  releaseDate = "Jan 15, 2026",
  aiModel = "YOLOv11-Nano",
  environment = "Production",
  isLatestVersion = true,
}: AppVersionScreenProps) {
  const insets = useSafeAreaInsets();
  const bottomClearance = insets.bottom + tabBarHeight;

  const rows: BuildInfoRow[] = [
    { key: "version", label: "Version", value: version },
    { key: "build", label: "Build number", value: build },
    { key: "release-date", label: "Release date", value: releaseDate },
    { key: "ai-model", label: "AI model", value: aiModel },
    {
      key: "environment",
      label: "Environment",
      value: environment,
      highlight: true,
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
          <Ionicons
            name="arrow-back"
            size={moderateScale(20)}
            color="#1D1D1D"
          />
        </TouchableOpacity>
        <View>
          <Text style={styles.headerTitle}>App Version</Text>
          <Text style={styles.headerSubtitle}>Build and release details</Text>
        </View>
      </View>

      {/* Hero card */}
      <View style={styles.heroCard}>
        <View style={styles.heroIconWrap}>
          <FontAwesome5 name="leaf" size={moderateScale(26)} color="#fff" />
        </View>
        <Text style={styles.heroVersion}>{version}</Text>
        {isLatestVersion ? (
          <Text style={styles.heroSubtitle}>You re on the latest version</Text>
        ) : (
          <Text style={styles.heroSubtitleOutdated}>
            A newer version is available
          </Text>
        )}
      </View>

      {/* Build information */}
      <Text style={styles.sectionTitle}>BUILD INFORMATION</Text>
      <View style={styles.card}>
        {rows.map((row, i) => (
          <View
            key={row.key}
            style={[styles.row, i !== rows.length - 1 && styles.rowBorder]}
          >
            <Text style={styles.rowLabel}>{row.label}</Text>
            <Text
              style={[styles.rowValue, row.highlight && styles.rowValueAccent]}
              numberOfLines={1}
            >
              {row.value}
            </Text>
          </View>
        ))}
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

  heroCard: {
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: scale(12),
    paddingVertical: verticalScale(28),
    paddingHorizontal: scale(16),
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
    width: scale(64),
    height: scale(64),
    borderRadius: scale(12),
  backgroundColor: ACCENT,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: verticalScale(16),
  },

  heroVersion: {
    fontSize: moderateScale(24),
    fontWeight: "700",
    color: "#1D1D1D",
    letterSpacing: 1,
  },

  heroSubtitle: {
    fontSize: moderateScale(13),
    color: "#9CA3AF",
    marginTop: verticalScale(6),
  },

  heroSubtitleOutdated: {
    fontSize: moderateScale(13),
    color: "#D97706",
    marginTop: verticalScale(6),
    fontWeight: "600",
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
    paddingHorizontal: scale(16),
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

  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: verticalScale(15),
  },

  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: "#F1F2F4",
  },

  rowLabel: {
    fontSize: moderateScale(14.5),
    fontWeight: "500",
    color: "#1D1D1D",
  },

  rowValue: {
    fontSize: moderateScale(14),
    color: "#9CA3AF",
    marginLeft: scale(12),
  },

  rowValueAccent: {
  color: ACCENT_TEXT,
    fontWeight: "600",
  },
});
