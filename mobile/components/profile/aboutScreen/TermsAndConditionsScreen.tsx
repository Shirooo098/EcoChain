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

interface TermsSection {
  key: string;
  title: string;
  body: string;
}

type TermsAndConditionsScreenProps = {
  onBack?: () => void;
  lastUpdated?: string;
  tabBarHeight?: number;
  sections?: TermsSection[];
};

const DEFAULT_SECTIONS: TermsSection[] = [
  {
    key: "acceptance",
    title: "Acceptance of Terms",
    body: "By creating an EcoLekta account, you agree to these terms and to the recycling program rules set by the City Environmental Management Office.",
  },
  {
    key: "eligibility",
    title: "Eligibility",
    body: "EcoLekta is available to verified residents aged 13 and above. Accounts must be linked to a valid government-issued ID for reward redemption.",
  },
  {
    key: "eco-points",
    title: "Eco Points",
    body: "Points are awarded based on verified weight and material type. Points hold no cash value, cannot be transferred, and expire 24 months after issuance if the account is inactive.",
  },
  {
    key: "acceptable-use",
    title: "Acceptable Use",
    body: "Depositing contaminated, hazardous, or non-recyclable materials in standard kiosks is prohibited. Tampering with kiosk sensors or submitting fraudulent pickup requests will result in suspension.",
  },
  {
    key: "rewards",
    title: "Rewards",
    body: "Eco Points may be redeemed for available goods and relief items provided through the EcoLekta program. Rewards are subject to available stock and may only be claimed according to the program's redemption rules. Eco Points have no cash value and cannot be exchanged for money.",
  },
  {
    key: "suspension-termination",
    title: "Suspension & Termination",
    body: "CEMO may suspend accounts involved in fraud, abuse, or repeated misclassification. Remaining points may be forfeited following an investigation.",
  },
  {
    key: "changes-to-terms",
    title: "Changes to Terms",
    body: "We may update these terms as the program evolves. Continued use of EcoLekta after an update constitutes acceptance of the revised terms.",
  },
];

export default function TermsAndConditionsScreen({
  onBack,
  lastUpdated = "August 15, 2026",
  tabBarHeight = 0,
  sections = DEFAULT_SECTIONS,
}: TermsAndConditionsScreenProps) {
  const insets = useSafeAreaInsets();
  const bottomClearance = insets.bottom + tabBarHeight;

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
          <Text className="font-bold text-[#1D1D1D]" style={styles.headerTitle}>Terms & Conditions</Text>
          <Text className="text-[#9CA3AF]" style={styles.headerSubtitle}>Last updated: {lastUpdated}</Text>
        </View>
      </View>

      {/* Highlighted intro banner — same pattern as PrivacyPolicyScreen */}
      <View className="flex-row bg-[#DCEEFF]" style={styles.banner}>
        <View className="items-center justify-center bg-[#C7E3FF]" style={styles.bannerIconWrap}>
          <Ionicons
            name="document-text-outline"
            size={moderateScale(18)}
            color="#2563EB"
          />
        </View>
        <View className="flex-1">
          <Text className="font-bold text-[#2563EB]" style={styles.bannerTitle}>Please read carefully</Text>
          <Text className="text-[#4B78A8]" style={styles.bannerBody}>
            These terms govern your use of EcoLekta and the recycling
            rewards program.
          </Text>
        </View>
      </View>

      {/* Sections — static, all shown at once (not collapsible) */}
      <View className="bg-white" style={styles.card}>
        {sections.map((section, i) => (
          <View
            key={section.key}
            className={i !== sections.length - 1 ? "border-b border-[#F1F2F4]" : ""}
            style={styles.section}
          >
            <Text className="font-bold text-[#1D1D1D]" style={styles.sectionTitle}>{section.title}</Text>
            <Text className="text-[#6B7280]" style={styles.sectionBody}>{section.body}</Text>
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

  banner: {
    borderRadius: scale(12),
    padding: scale(16),
    marginTop: verticalScale(8),
    marginBottom: verticalScale(20),
  },

  bannerIconWrap: {
    width: scale(32),
    height: scale(32),
    borderRadius: scale(12),
    marginRight: scale(12),
  },

  bannerTitle: {
    fontSize: moderateScale(14.5),
    marginBottom: verticalScale(4),
  },

  bannerBody: {
    fontSize: moderateScale(13),
    lineHeight: moderateScale(19),
  },

  card: {
    borderRadius: scale(12),
    paddingHorizontal: scale(16),
    paddingBottom: verticalScale(8),
    marginBottom: verticalScale(28),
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

  section: {
    paddingVertical: verticalScale(16),
  },


  sectionTitle: {
    fontSize: moderateScale(15),
    marginBottom: verticalScale(8),
  },

  sectionBody: {
    fontSize: moderateScale(13.5),
    lineHeight: moderateScale(20),
  },
});
