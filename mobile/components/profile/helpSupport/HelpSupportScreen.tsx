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

const ACCENT_TEXT = "#4F82B3";

interface HelpRow {
  key: string;
  label: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
  onPress?: () => void;
}

interface HelpSection {
  key: string;
  title: string;
  rows: HelpRow[];
}

type HelpSupportScreenProps = {
  onBack?: () => void;
  tabBarHeight?: number;
  supportHours?: string;
  onHelpCenter?: () => void;
  onContactSupport?: () => void;
  onSendFeedback?: () => void;
};

export default function HelpSupportScreen({
  onBack,
  tabBarHeight = 0,
  supportHours = "CEMO support is available Monday to Saturday, 8:00 AM – 6:00 PM.",
  onHelpCenter,
  onContactSupport,
  onSendFeedback,
}: HelpSupportScreenProps) {
  const insets = useSafeAreaInsets();
  const bottomClearance = insets.bottom + tabBarHeight;

  const sections: HelpSection[] = [
    {
      key: "self-service",
      title: "SELF SERVICE",
      rows: [
        {
          key: "help-center",
          label: "Help Center / FAQs",
          subtitle: "Answers to common questions",
          icon: "book-outline",
          onPress: onHelpCenter,
        },
      ],
    },
    {
      key: "get-in-touch",
      title: "GET IN TOUCH",
      rows: [
        {
          // Merged with the former "Report a Problem" row — both led to
          // the same kind of action (reach the team about something), so
          // ContactSupportScreen now covers chat/email/hotline AND
          // reporting a kiosk/points/pickup/app issue in one form.
          key: "contact-support",
          label: "Contact Support",
          subtitle: "Chat, email, hotline, or report an issue",
          icon: "chatbubble-outline",
          onPress: onContactSupport,
        },
        {
          key: "send-feedback",
          label: "Send Feedback",
          subtitle: "Tell us how we can improve",
          icon: "star-outline",
          onPress: onSendFeedback,
        },
      ],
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
          <Ionicons name="arrow-back" size={moderateScale(20)} color="#1D1D1D" />
        </TouchableOpacity>
        <View>
          <Text className="font-bold text-[#1D1D1D]" style={styles.headerTitle}>Help & Support</Text>
          <Text className="text-[#9CA3AF]" style={styles.headerSubtitle}>Were here to help</Text>
        </View>
      </View>

      {/* Status banner */}
      <View className="flex-row bg-[#DCEEFF]" style={styles.banner}>
        <View className="items-center justify-center bg-[#C7E3FF]" style={styles.bannerIconWrap}>
          <Ionicons
            name="headset-outline"
            size={moderateScale(18)}
            color={ACCENT_TEXT}
          />
        </View>
        <View className="flex-1">
          <Text className="font-bold text-[#4F82B3]" style={styles.bannerTitle}>Were here for you</Text>
          <Text className="text-[#4F78A0]" style={styles.bannerBody}>{supportHours}</Text>
        </View>
      </View>

      {/* Sections */}
      {sections.map((section) => (
        <View key={section.key} style={styles.sectionWrap}>
          <Text className="font-semibold text-[#9CA3AF]" style={styles.sectionTitle}>{section.title}</Text>
          <View className="bg-white" style={styles.card}>
            {section.rows.map((row, i) => (
              <TouchableOpacity
                key={row.key}
                className={`flex-row items-center ${i !== section.rows.length - 1 ? "border-b border-[#F1F2F4]" : ""}`}
                style={styles.row}
                onPress={row.onPress}
                activeOpacity={0.6}
              >
                <View className="items-center justify-center bg-[#F3F4F6]" style={styles.iconWrap}>
                  <Ionicons name={row.icon} size={moderateScale(18)} color="#374151" />
                </View>

                <View className="flex-1" style={styles.rowTextWrap}>
                  <Text className="font-semibold text-[#1D1D1D]" style={styles.rowLabel}>{row.label}</Text>
                  <Text className="text-[#9CA3AF]" style={styles.rowSubtitle} numberOfLines={2}>
                    {row.subtitle}
                  </Text>
                </View>

                <Ionicons
                  name="chevron-forward"
                  size={moderateScale(18)}
                  color="#B0B6BE"
                />
              </TouchableOpacity>
            ))}
          </View>
        </View>
      ))}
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
    marginBottom: verticalScale(24),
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

  sectionWrap: {
    marginBottom: verticalScale(20),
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
    borderRadius: scale(12),
    paddingHorizontal: scale(4),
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
    paddingVertical: verticalScale(14),
    paddingHorizontal: scale(12),
  },


  iconWrap: {
    width: scale(36),
    height: scale(36),
    borderRadius: scale(12),
    marginRight: scale(12),
  },

  rowTextWrap: {
    marginRight: scale(8),
  },

  rowLabel: {
    fontSize: moderateScale(15),
    marginBottom: verticalScale(2),
  },

  rowSubtitle: {
    fontSize: moderateScale(12.5),
  },
});
