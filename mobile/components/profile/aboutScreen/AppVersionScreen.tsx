
import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  scale,
  verticalScale,
  moderateScale,
} from "react-native-size-matters";
import Ionicons from "@expo/vector-icons/Ionicons";
import FontAwesome5 from "@expo/vector-icons/FontAwesome5";

const ACCENT = "#2F5D8A";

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
    {
      key: "release-date",
      label: "Release date",
      value: releaseDate,
    },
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
          <Ionicons
            name="arrow-back"
            size={moderateScale(20)}
            color="#1A2230"
          />
        </TouchableOpacity>

        <View>
          <Text style={styles.headerTitle}>App version</Text>
          <Text style={styles.headerSubtitle}>
            Build and release details
          </Text>
        </View>
      </View>

      {/* Hero card */}
      <View style={[styles.card, styles.heroCard]}>
        <View style={styles.heroIconWrap}>
          <FontAwesome5
            name="leaf"
            size={moderateScale(26)}
            color={ACCENT}
          />
        </View>

        <Text style={styles.heroVersion}>{version}</Text>

        {isLatestVersion ? (
          <Text style={styles.heroSubtitle}>
            Youre on the latest version
          </Text>
        ) : (
          <Text style={styles.heroSubtitleOutdated}>
            A newer version is available
          </Text>
        )}
      </View>

      {/* Build information */}
      <Text style={styles.sectionTitle}>
        Build information
      </Text>

      <View style={styles.card}>
        {rows.map((row, i) => {
          const isLast = i === rows.length - 1;

          return (
            <View
              key={row.key}
              style={[
                styles.row,
                !isLast && styles.rowBorder,
              ]}
            >
              <Text style={styles.rowLabel}>
                {row.label}
              </Text>

              <Text
                style={[
                  styles.rowValue,
                  row.highlight && styles.rowValueHighlight,
                ]}
                numberOfLines={1}
              >
                {row.value}
              </Text>
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#EAF0F8",
  },

  content: {
    paddingHorizontal: scale(16),
  },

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

  headerTitle: {
    fontSize: moderateScale(16),
    fontWeight: "700",
    color: "#1A2230",
  },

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
    paddingVertical: verticalScale(28),
    paddingHorizontal: scale(16),
    marginBottom: verticalScale(18),
  },

  heroIconWrap: {
    width: scale(64),
    height: scale(64),
    borderRadius: scale(12),
    backgroundColor: "#DCE6F4",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: verticalScale(16),
  },

  heroVersion: {
    fontSize: moderateScale(24),
    fontWeight: "700",
    color: ACCENT,
    letterSpacing: 1,
  },

  heroSubtitle: {
    fontSize: moderateScale(12),
    color: "#6B7A90",
    marginTop: verticalScale(6),
  },

  heroSubtitleOutdated: {
    fontSize: moderateScale(12),
    fontWeight: "600",
    color: "#D97706",
    marginTop: verticalScale(6),
  },

  sectionTitle: {
    fontSize: moderateScale(11),
    fontWeight: "500",
    color: "#6B7A90",
    marginLeft: scale(4),
    marginBottom: verticalScale(6),
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: verticalScale(16),
    paddingHorizontal: scale(14),
  },

  rowBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#E3E8EF",
  },

  rowLabel: {
    flexShrink: 1,
    fontSize: moderateScale(13),
    fontWeight: "600",
    color: "#1A2230",
  },

  rowValue: {
    flexShrink: 1,
    fontSize: moderateScale(12),
    color: "#6B7A90",
    marginLeft: scale(12),
    textAlign: "right",
  },

  rowValueHighlight: {
    fontWeight: "700",
    color: ACCENT,
  },
});
