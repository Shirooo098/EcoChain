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

// Same tokens used across PrivacySecurityScreen / HelpSupportScreen's
// banners, so this hero card reads as part of the same visual family
// instead of the old standalone dark-green treatment.
const ACCENT = "#6FA8DC";
const ACCENT_TEXT = "#4F82B3";
const ACCENT_LIGHT = "#DCEEFF";
const ACCENT_ICON_BG = "#C7E3FF";
const ACCENT_BODY_TEXT = "#4F78A0";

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
          <Text style={styles.headerTitle}>About Us</Text>
          <Text style={styles.headerSubtitle}>
            Building a cleaner city together
          </Text>
        </View>
      </View>

      {/* Hero card — now the same light-blue banner treatment as
          PrivacySecurityScreen / HelpSupportScreen instead of a dark card. */}
      <View style={styles.heroCard}>
        <View style={styles.heroIconBadge}>
          <FontAwesome5
            name="leaf"
            size={moderateScale(24)}
            color={ACCENT_TEXT}
          />
        </View>

        <Text style={styles.heroDescription}>{description}</Text>
      </View>

      {/* Stats row */}
      <View style={styles.statsRow}>
        {stats.map((stat) => (
          <View key={stat.key} style={styles.statCard}>
            <Text style={styles.statValue}>{stat.value}</Text>
            <Text style={styles.statLabel}>{stat.label}</Text>
          </View>
        ))}
      </View>

      {/* Operated by */}
      <Text style={styles.sectionTitle}>OPERATED BY</Text>

      <View style={styles.operatedByCard}>
        <View style={styles.operatedByIconWrap}>
          <Ionicons
            name="business-outline"
            size={moderateScale(20)}
            color="#374151"
          />
        </View>

        <View style={styles.operatedByTextWrap}>
          <Text style={styles.operatedByName}>{operatedByName}</Text>
          <Text style={styles.operatedByLocation}>
            {operatedByLocation}
          </Text>
        </View>
      </View>

      {/* Partner */}
      <Text style={styles.sectionTitle}>OUR PARTNER</Text>

      <View style={styles.card}>
        {partners.map((partner) => (
          <View key={partner.key} style={styles.partnerRow}>
            <View style={styles.partnerIconWrap}>
              <Ionicons
                name="leaf-outline"
                size={moderateScale(20)}
                color={ACCENT_TEXT}
              />
            </View>

            <View style={styles.partnerTextWrap}>
              <Text style={styles.partnerName}>{partner.name}</Text>
              <Text style={styles.partnerLocation}>
                City Government of Marikina
              </Text>
            </View>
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
    borderRadius: scale(18),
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
    backgroundColor: ACCENT_LIGHT,
    borderRadius: scale(18),
    padding: scale(20),
    marginTop: verticalScale(8),
    marginBottom: verticalScale(16),
    minHeight: verticalScale(160),
    justifyContent: "space-between",
  },

  heroIconBadge: {
    width: scale(48),
    height: scale(48),
    borderRadius: scale(14),
    backgroundColor: ACCENT_ICON_BG,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: verticalScale(12),
  },

  heroDescription: {
    fontSize: moderateScale(13.5),
    lineHeight: moderateScale(20),
    color: ACCENT_BODY_TEXT,
  },

  statsRow: {
    flexDirection: "row",
    marginBottom: verticalScale(24),
    gap: scale(10),
  },

  statCard: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: scale(16),
    paddingVertical: verticalScale(16),
    alignItems: "center",

    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOpacity: 0.05,
        shadowRadius: 6,
        shadowOffset: {
          width: 0,
          height: 2,
        },
      },
      android: {
        elevation: 1,
      },
    }),
  },

  statValue: {
    fontSize: moderateScale(18),
    fontWeight: "700",
    color: ACCENT_TEXT,
  },

  statLabel: {
    fontSize: moderateScale(11.5),
    color: "#9CA3AF",
    marginTop: verticalScale(3),
  },

  sectionTitle: {
    fontSize: moderateScale(12),
    fontWeight: "600",
    color: ACCENT_TEXT,
    letterSpacing: 0.5,
    marginBottom: verticalScale(8),
    marginLeft: scale(4),
  },

  operatedByCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: scale(18),
    padding: scale(16),
    marginBottom: verticalScale(24),

    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOpacity: 0.05,
        shadowRadius: 6,
        shadowOffset: {
          width: 0,
          height: 2,
        },
      },
      android: {
        elevation: 1,
      },
    }),
  },

  operatedByIconWrap: {
    width: scale(40),
    height: scale(40),
    borderRadius: scale(20),
    backgroundColor: ACCENT_ICON_BG,
    alignItems: "center",
    justifyContent: "center",
    marginRight: scale(14),
  },

  operatedByTextWrap: {
    flex: 1,
  },

  operatedByName: {
    fontSize: moderateScale(15),
    fontWeight: "700",
    color: "#1D1D1D",
    lineHeight: moderateScale(20),
  },

  operatedByLocation: {
    fontSize: moderateScale(12.5),
    color: "#9CA3AF",
    marginTop: verticalScale(3),
  },

  card: {
    backgroundColor: "#fff",
    borderRadius: scale(18),
    paddingHorizontal: scale(16),
    marginBottom: verticalScale(24),

    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOpacity: 0.05,
        shadowRadius: 6,
        shadowOffset: {
          width: 0,
          height: 2,
        },
      },
      android: {
        elevation: 1,
      },
    }),
  },

  partnerRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: verticalScale(16),
  },

  partnerIconWrap: {
    width: scale(42),
    height: scale(42),
    borderRadius: scale(14),
    backgroundColor: ACCENT_ICON_BG,
    alignItems: "center",
    justifyContent: "center",
    marginRight: scale(14),
  },

  partnerTextWrap: {
    flex: 1,
  },

  partnerName: {
    fontSize: moderateScale(14.5),
    fontWeight: "700",
    color: "#1D1D1D",
    lineHeight: moderateScale(20),
  },

  partnerLocation: {
    fontSize: moderateScale(12.5),
    color: "#9CA3AF",
    marginTop: verticalScale(3),
  },

  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: "#F1F2F4",
  },
});