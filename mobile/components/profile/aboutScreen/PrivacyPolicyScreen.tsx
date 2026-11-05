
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

interface PolicySection {
  key: string;
  title: string;
  body: string;
}

type PrivacyPolicyScreenProps = {
  onBack?: () => void;
  lastUpdated?: string;
  tabBarHeight?: number;
  sections?: PolicySection[];
};

const DEFAULT_SECTIONS: PolicySection[] = [
  {
    key: "information-we-collect",
    title: "Information We Collect",
    body: "Account details (name, email, mobile number, barangay), verified ID reference, deposit and redemption records, kiosk interaction logs, and optional location data used to find nearby kiosks.",
  },
  {
    key: "how-we-use-your-data",
    title: "How We Use Your Data",
    body: "To credit eco points accurately, verify identity for reward redemption, schedule waste pickups, prevent fraud, and produce anonymized environmental reports for the city.",
  },
  {
    key: "waste-images",
    title: "Waste Images",
    body: "Photos captured at kiosks or uploaded with pickup requests are used to train and audit the AI classification model. Images are retained for six months and are not linked to public profiles.",
  },
  {
    key: "data-sharing",
    title: "Data Sharing",
    body: "Aggregated, anonymized statistics are shared with CEMO and partner agencies. Personally identifiable information is shared only when required by law.",
  },
  {
    key: "your-rights",
    title: "Your Rights",
    body: "You may request a copy of your data, correct inaccurate information, or delete your activity history at any time from Data & Permissions.",
  },
  {
    key: "security",
    title: "Security",
    body: "Data is encrypted in transit and at rest. Access is restricted to authorized CEMO personnel under role-based permissions with full audit logging.",
  },
];

export default function PrivacyPolicyScreen({
  onBack,
  lastUpdated = "August 15, 2026",
  tabBarHeight = 0,
  sections = DEFAULT_SECTIONS,
}: PrivacyPolicyScreenProps) {
  const insets = useSafeAreaInsets();
  const bottomClearance = insets.bottom + tabBarHeight;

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
          <Text style={styles.headerTitle}>
            Privacy policy
          </Text>

          <Text style={styles.headerSubtitle}>
            Last updated: {lastUpdated}
          </Text>
        </View>
      </View>

      {/* Privacy introduction banner */}
      <View style={styles.banner}>
        <View style={styles.bannerIconWrap}>
          <Ionicons
            name="shield-checkmark-outline"
            size={moderateScale(20)}
            color={ACCENT}
          />
        </View>

        <View style={styles.bannerTextWrap}>
          <Text style={styles.bannerTitle}>
            Your privacy matters
          </Text>

          <Text style={styles.bannerBody}>
            We collect only what is needed to operate the
            recycling program and never sell personal data.
          </Text>
        </View>
      </View>

      {/* Privacy policy sections */}
      <Text style={styles.sectionLabel}>
        Privacy information
      </Text>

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
  borderRadius: scale(14),
  borderWidth: StyleSheet.hairlineWidth,
  borderColor: "#DDE4EE",
  overflow: "hidden",
  marginBottom: verticalScale(30),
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
