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
          <Ionicons
            name="arrow-back"
            size={moderateScale(20)}
            color="#1D1D1D"
          />
        </TouchableOpacity>
        <View>
          <Text className="font-bold text-[#1D1D1D]" style={styles.headerTitle}>App Version</Text>
          <Text className="text-[#9CA3AF]" style={styles.headerSubtitle}>Build and release details</Text>
        </View>
      </View>

      {/* Hero card */}
      <View className="items-center bg-white" style={styles.heroCard}>
        <View className="items-center justify-center bg-[#6FA8DC]" style={styles.heroIconWrap}>
          <FontAwesome5 name="leaf" size={moderateScale(26)} color="#fff" />
        </View>
        <Text className="font-bold text-[#1D1D1D]" style={styles.heroVersion}>{version}</Text>
        {isLatestVersion ? (
          <Text className="text-[#9CA3AF]" style={styles.heroSubtitle}>You re on the latest version</Text>
        ) : (
          <Text className="font-semibold text-[#D97706]" style={styles.heroSubtitleOutdated}>
            A newer version is available
          </Text>
        )}
      </View>

      {/* Build information */}
      <Text className="font-semibold text-[#9CA3AF]" style={styles.sectionTitle}>BUILD INFORMATION</Text>
      <View className="bg-white" style={styles.card}>
        {rows.map((row, i) => (
          <View
            key={row.key}
            className={`flex-row items-center justify-between ${i !== rows.length - 1 ? "border-b border-[#F1F2F4]" : ""}`}
            style={styles.row}
          >
            <Text className="font-medium text-[#1D1D1D]" style={styles.rowLabel}>{row.label}</Text>
            <Text
              className={row.highlight ? "font-semibold text-[#4F82B3]" : "text-[#9CA3AF]"}
              style={styles.rowValue}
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

  content: {
    paddingHorizontal: scale(20),
  },

  header: {
    paddingVertical: verticalScale(14),
  },

  backButton: {
    width: scale(36),
    height: scale(36),
    borderRadius: scale(12),
    marginRight: scale(12),
  },

  headerTitle: {
    fontSize: moderateScale(18),
  },

  headerSubtitle: {
    fontSize: moderateScale(13),
    marginTop: verticalScale(2),
  },

  heroCard: {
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
    marginBottom: verticalScale(16),
  },

  heroVersion: {
    fontSize: moderateScale(24),
    letterSpacing: 1,
  },

  heroSubtitle: {
    fontSize: moderateScale(13),
    marginTop: verticalScale(6),
  },

  heroSubtitleOutdated: {
    fontSize: moderateScale(13),
    marginTop: verticalScale(6),
  },

  sectionTitle: {
    fontSize: moderateScale(12),
    letterSpacing: 0.5,
    marginBottom: verticalScale(8),
    marginLeft: scale(4),
  },

  card: {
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
    paddingVertical: verticalScale(15),
  },


  rowLabel: {
    fontSize: moderateScale(14.5),
  },

  rowValue: {
    fontSize: moderateScale(14),
    marginLeft: scale(12),
  },

});
