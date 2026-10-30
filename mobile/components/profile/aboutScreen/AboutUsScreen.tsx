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
import FontAwesome5 from "@expo/vector-icons/FontAwesome5";

const ACCENT = "#2F5D8A";

interface StatItem {
  key: string;
  value: string;
  label: string;
}

interface Partner {
  key: string;
  name: string;
}

type AboutUsScreenProps = {
  onBack?: () => void;
  tabBarHeight?: number;
  description?: string;
  residentsCount?: number;
  kiosksCount?: number;
  recycledAmount?: string;
  operatedByName?: string;
  operatedByLocation?: string;
  partners?: Partner[];
  loading?: boolean;
};

const DEFAULT_PARTNERS: Partner[] = [
  {
    key: "cemo",
    name: "City Environmental Management Office (CEMO)",
  },
];

function formatCount(n: number): string {
  if (n >= 1000) {
    return `${(n / 1000).toFixed(1)}k`;
  }

  return String(n);
}

export default function AboutUsScreen({
  onBack,
  tabBarHeight = 0,
  description = "EcoChain turns everyday recycling into measurable environmental impact. By pairing computer-vision smart kiosks with an eco-reward wallet, we make it rewarding for every resident to keep our city clean.",
  residentsCount = 0,
  kiosksCount = 1,
  recycledAmount = "0t",
  operatedByName = "City Environmental Management Office",
  operatedByLocation = "Marikina City, Philippines",
  partners = DEFAULT_PARTNERS,
  loading = false,
}: AboutUsScreenProps) {
  const insets = useSafeAreaInsets();
  const bottomClearance = insets.bottom + tabBarHeight;

  const stats: StatItem[] = [
    {
      key: "residents",
      value: loading ? "—" : formatCount(residentsCount),
      label: "Residents",
    },
    {
      key: "recycled",
      value: recycledAmount,
      label: "Recycled",
    },
    {
      key: "kiosks",
      value: loading ? "—" : String(kiosksCount),
      label: "Kiosks",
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
          <Text style={styles.headerTitle}>About us</Text>
          <Text style={styles.headerSubtitle}>Building a cleaner city together</Text>
        </View>
      </View>

      {/* Mission card */}
      <View style={[styles.card, styles.heroCard]}>
        <View style={styles.heroIconBadge}>
          <FontAwesome5 name="leaf" size={moderateScale(22)} color={ACCENT} />
        </View>
        <Text style={styles.heroDescription}>{description}</Text>
      </View>

      {/* Stats row */}
      <View style={styles.statsRow}>
        {stats.map((stat) => (
          <View key={stat.key} style={[styles.card, styles.statCard]}>
            <Text style={styles.statValue}>{stat.value}</Text>
            <Text style={styles.statLabel}>{stat.label}</Text>
          </View>
        ))}
      </View>

      {/* Operated by */}
      <Text style={styles.sectionLabel}>Operated by</Text>
      <View style={[styles.card, styles.infoRow]}>
        <View style={styles.iconBox}>
          <Ionicons name="business-outline" size={moderateScale(18)} color="#3C4350" />
        </View>
        <View style={styles.infoText}>
          <Text style={styles.infoName}>{operatedByName}</Text>
          <Text style={styles.infoDetail}>{operatedByLocation}</Text>
        </View>
      </View>

      {/* Partner */}
      <Text style={[styles.sectionLabel, styles.sectionGap]}>Our partner</Text>
      <View style={styles.card}>
        {partners.map((partner, i) => {
          const isLast = i === partners.length - 1;

          return (
            <View
              key={partner.key}
              style={[styles.infoRow, !isLast && styles.rowBorder]}
            >
              <View style={styles.iconBox}>
                <Ionicons name="leaf-outline" size={moderateScale(18)} color={ACCENT} />
              </View>
              <View style={styles.infoText}>
                <Text style={styles.infoName}>{partner.name}</Text>
                <Text style={styles.infoDetail}>City Government of Marikina</Text>
              </View>
            </View>
          );
        })}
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
    padding: scale(16),
    marginBottom: verticalScale(12),
  },
  heroIconBadge: {
    width: scale(44),
    height: scale(44),
    borderRadius: scale(12),
    backgroundColor: "#DCE6F4",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: verticalScale(12),
  },
  heroDescription: {
    fontSize: moderateScale(12),
    lineHeight: moderateScale(18),
    color: "#6B7A90",
  },

  statsRow: {
    flexDirection: "row",
    gap: scale(10),
    marginBottom: verticalScale(18),
  },
  statCard: {
    flex: 1,
    alignItems: "center",
    paddingVertical: verticalScale(14),
  },
  statValue: { fontSize: moderateScale(17), fontWeight: "700", color: ACCENT },
  statLabel: {
    fontSize: moderateScale(11),
    color: "#6B7A90",
    marginTop: verticalScale(3),
  },

  sectionLabel: {
    fontSize: moderateScale(11),
    fontWeight: "500",
    color: "#6B7A90",
    marginLeft: scale(4),
    marginBottom: verticalScale(6),
  },
  sectionGap: { marginTop: verticalScale(18) },

  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: scale(14),
  },
  rowBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#E3E8EF",
  },
  iconBox: {
    width: scale(34),
    height: scale(34),
    borderRadius: scale(9),
    backgroundColor: "#DCE6F4",
    alignItems: "center",
    justifyContent: "center",
    marginRight: scale(12),
  },
  infoText: { flex: 1 },
  infoName: { fontSize: moderateScale(13), fontWeight: "700", color: "#1A2230" },
  infoDetail: {
    fontSize: moderateScale(11),
    color: "#6B7A90",
    marginTop: verticalScale(2),
  },
});