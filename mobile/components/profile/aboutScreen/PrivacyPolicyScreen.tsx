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
          <Ionicons name="arrow-back" size={moderateScale(20)} color="#1D1D1D" />
        </TouchableOpacity>
        <View>
          <Text style={styles.headerTitle}>Privacy Policy</Text>
          <Text style={styles.headerSubtitle}>Last updated: {lastUpdated}</Text>
        </View>
      </View>

      {/* Highlighted intro banner */}
      <View style={styles.banner}>
        <View style={styles.bannerIconWrap}>
          <Ionicons
            name="shield-checkmark-outline"
            size={moderateScale(18)}
            color="#16A34A"
          />
        </View>
        <View style={styles.bannerTextWrap}>
          <Text style={styles.bannerTitle}>Your privacy matters</Text>
          <Text style={styles.bannerBody}>
            We collect only what is needed to operate the recycling program
            and never sell personal data.
          </Text>
        </View>
      </View>

      {/* Sections — static, all shown at once (not collapsible) */}
      <View style={styles.card}>
        {sections.map((section, i) => (
          <View
            key={section.key}
            style={[
              styles.section,
              i !== sections.length - 1 && styles.sectionBorder,
            ]}
          >
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <Text style={styles.sectionBody}>{section.body}</Text>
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

banner: {
  flexDirection: "row",
  backgroundColor: "#DCEEFF",
  borderRadius: scale(12),
  padding: scale(16),
  marginTop: verticalScale(8),
  marginBottom: verticalScale(20),
},

bannerIconWrap: {
  width: scale(32),
  height: scale(32),
  borderRadius: scale(12),
  backgroundColor: "#C7E3FF",
  alignItems: "center",
  justifyContent: "center",
  marginRight: scale(12),
},

  bannerTextWrap: {
    flex: 1,
  },

bannerTitle: {
  fontSize: moderateScale(14.5),
  fontWeight: "700",
  color: "#2563EB",
  marginBottom: verticalScale(4),
},

bannerBody: {
  fontSize: moderateScale(13),
  color: "#4B78A8",
  lineHeight: moderateScale(19),
},

  card: {
    backgroundColor: "#fff",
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

  sectionBorder: {
    borderBottomWidth: 1,
    borderBottomColor: "#F1F2F4",
  },

  sectionTitle: {
    fontSize: moderateScale(15),
    fontWeight: "700",
    color: "#1D1D1D",
    marginBottom: verticalScale(8),
  },

  sectionBody: {
    fontSize: moderateScale(13.5),
    color: "#6B7280",
    lineHeight: moderateScale(20),
  },
});