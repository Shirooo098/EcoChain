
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

const ACCENT = "#2F5D8A";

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
      style={styles.root}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: insets.top + verticalScale(6),
          paddingBottom: bottomClearance + verticalScale(60),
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
          <Text style={styles.headerTitle}>
            Terms & conditions
          </Text>

          <Text style={styles.headerSubtitle}>
            Last updated: {lastUpdated}
          </Text>
        </View>
      </View>

      {/* Introduction banner */}
      <View style={styles.banner}>
        <View style={styles.bannerIconWrap}>
          <Ionicons
            name="document-text-outline"
            size={moderateScale(20)}
            color={ACCENT}
          />
        </View>

        <View style={styles.bannerTextWrap}>
          <Text style={styles.bannerTitle}>
            Please read carefully
          </Text>

          <Text style={styles.bannerBody}>
            These terms govern your use of EcoLekta
            and the recycling rewards program.
          </Text>
        </View>
      </View>

      {/* Section heading */}
      <Text style={styles.sectionLabel}>
        Terms information
      </Text>

      {/* Terms sections */}
      <View style={styles.card}>
        {sections.map((section, i) => {
          const isLast = i === sections.length - 1;

          return (
            <View
              key={section.key}
              style={[
                styles.section,
                !isLast && styles.sectionBorder,
              ]}
            >
              <Text style={styles.sectionTitle}>
                {section.title}
              </Text>

              <Text style={styles.sectionBody}>
                {section.body}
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
    borderRadius: scale(12),
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "#DDE4EE",
    overflow: "hidden",
    marginBottom: verticalScale(24),
  },

  banner: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "#FFFFFF",
    borderRadius: scale(12),
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "#DDE4EE",
    padding: scale(16),
    marginBottom: verticalScale(20),
  },

  bannerIconWrap: {
    width: scale(40),
    height: scale(40),
    borderRadius: scale(12),
    backgroundColor: "#DCE6F4",
    alignItems: "center",
    justifyContent: "center",
    marginRight: scale(12),
  },

  bannerTextWrap: {
    flex: 1,
  },

  bannerTitle: {
    fontSize: moderateScale(13),
    fontWeight: "700",
    color: "#1A2230",
    marginBottom: verticalScale(6),
  },

  bannerBody: {
    fontSize: moderateScale(12),
    lineHeight: moderateScale(19),
    color: "#6B7A90",
  },

  sectionLabel: {
    fontSize: moderateScale(11),
    fontWeight: "500",
    color: "#6B7A90",
    marginLeft: scale(4),
    marginBottom: verticalScale(8),
  },

  section: {
    paddingVertical: verticalScale(18),
    paddingHorizontal: scale(16),
  },

  sectionBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#E3E8EF",
  },

  sectionTitle: {
    fontSize: moderateScale(13),
    fontWeight: "700",
    color: "#1A2230",
    marginBottom: verticalScale(10),
  },

  sectionBody: {
    fontSize: moderateScale(12),
    lineHeight: moderateScale(20),
    color: "#6B7A90",
  },
});
