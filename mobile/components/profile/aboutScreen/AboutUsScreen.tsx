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
const ACCENT_TEXT = "#4F82B3";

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
  description = "EcoLekta turns everyday recycling into measurable environmental impact. By pairing computer-vision smart kiosks with an eco-reward wallet, we make it rewarding for every resident to keep our city clean.",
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
          <Text className="font-bold text-[#1D1D1D]" style={styles.headerTitle}>About Us</Text>
          <Text className="text-[#9CA3AF]" style={styles.headerSubtitle}>
            Building a cleaner city together
          </Text>
        </View>
      </View>

      {/* Hero card — now the same light-blue banner treatment as
          PrivacySecurityScreen / HelpSupportScreen instead of a dark card. */}
      <View className="bg-[#DCEEFF] justify-between" style={styles.heroCard}>
        <View className="items-center justify-center bg-[#C7E3FF]" style={styles.heroIconBadge}>
          <FontAwesome5
            name="leaf"
            size={moderateScale(24)}
            color={ACCENT_TEXT}
          />
        </View>

        <Text className="text-[#4F78A0]" style={styles.heroDescription}>{description}</Text>
      </View>

      {/* Stats row */}
      <View className="flex-row" style={styles.statsRow}>
        {stats.map((stat) => (
          <View key={stat.key} className="flex-1 items-center bg-white" style={styles.statCard}>
            <Text className="font-bold text-[#4F82B3]" style={styles.statValue}>{stat.value}</Text>
            <Text className="text-[#9CA3AF]" style={styles.statLabel}>{stat.label}</Text>
          </View>
        ))}
      </View>

      {/* Operated by */}
      <Text className="font-semibold text-[#4F82B3]" style={styles.sectionTitle}>OPERATED BY</Text>

      <View className="flex-row items-center bg-white" style={styles.operatedByCard}>
        <View className="items-center justify-center bg-[#C7E3FF]" style={styles.operatedByIconWrap}>
          <Ionicons
            name="business-outline"
            size={moderateScale(20)}
            color="#374151"
          />
        </View>

        <View className="flex-1">
          <Text className="font-bold text-[#1D1D1D]" style={styles.operatedByName}>{operatedByName}</Text>
          <Text className="text-[#9CA3AF]" style={styles.operatedByLocation}>
            {operatedByLocation}
          </Text>
        </View>
      </View>

      {/* Partner */}
      <Text className="font-semibold text-[#4F82B3]" style={styles.sectionTitle}>OUR PARTNER</Text>

      <View className="bg-white" style={styles.card}>
        {partners.map((partner) => (
          <View key={partner.key} className="flex-row items-center" style={styles.partnerRow}>
            <View className="items-center justify-center bg-[#C7E3FF]" style={styles.partnerIconWrap}>
              <Ionicons
                name="leaf-outline"
                size={moderateScale(20)}
                color={ACCENT_TEXT}
              />
            </View>

            <View className="flex-1">
              <Text className="font-bold text-[#1D1D1D]" style={styles.partnerName}>{partner.name}</Text>
              <Text className="text-[#9CA3AF]" style={styles.partnerLocation}>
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

  content: {
    paddingHorizontal: scale(20),
  },

  header: {
    paddingVertical: verticalScale(14),
  },

  backButton: {
    width: scale(36),
    height: scale(36),
    borderRadius: scale(18),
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
    borderRadius: scale(18),
    padding: scale(20),
    marginTop: verticalScale(8),
    marginBottom: verticalScale(16),
    minHeight: verticalScale(160),
  },

  heroIconBadge: {
    width: scale(48),
    height: scale(48),
    borderRadius: scale(14),
    marginBottom: verticalScale(12),
  },

  heroDescription: {
    fontSize: moderateScale(13.5),
    lineHeight: moderateScale(20),
  },

  statsRow: {
    marginBottom: verticalScale(24),
    gap: scale(10),
  },

  statCard: {
    borderRadius: scale(16),
    paddingVertical: verticalScale(16),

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
  },

  statLabel: {
    fontSize: moderateScale(11.5),
    marginTop: verticalScale(3),
  },

  sectionTitle: {
    fontSize: moderateScale(12),
    letterSpacing: 0.5,
    marginBottom: verticalScale(8),
    marginLeft: scale(4),
  },

  operatedByCard: {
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
    marginRight: scale(14),
  },

  operatedByName: {
    fontSize: moderateScale(15),
    lineHeight: moderateScale(20),
  },

  operatedByLocation: {
    fontSize: moderateScale(12.5),
    marginTop: verticalScale(3),
  },

  card: {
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
    paddingVertical: verticalScale(16),
  },

  partnerIconWrap: {
    width: scale(42),
    height: scale(42),
    borderRadius: scale(14),
    marginRight: scale(14),
  },

  partnerName: {
    fontSize: moderateScale(14.5),
    lineHeight: moderateScale(20),
  },

  partnerLocation: {
    fontSize: moderateScale(12.5),
    marginTop: verticalScale(3),
  },

});
