import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Platform,
  Linking,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import Ionicons from "@expo/vector-icons/Ionicons";

// Same blue tokens as HelpSupportScreen / AboutUsScreen, so this screen
// reads as part of the same visual family instead of the old green.
const ACCENT = "#6FA8DC";
const ACCENT_TEXT = "#4F82B3";
const ACCENT_LIGHT = "#DCEEFF";
const ACCENT_BODY_TEXT = "#4F78A0";
const DISABLED_BG = "#E5E7EB";
const DISABLED_TEXT = "#9CA3AF";

type ProblemType = "wrong-points" | "app-bug" | "account-issue" | "other";

interface ProblemTypeOption {
  key: ProblemType;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
}

interface ContactChannel {
  key: string;
  label: string;
  detail: string;
  icon: keyof typeof Ionicons.glyphMap;
  onPress?: () => void;
}

const PROBLEM_TYPES: ProblemTypeOption[] = [
  { key: "wrong-points", label: "Wrong points", icon: "bug-outline" },
  { key: "app-bug", label: "App bug", icon: "bug-outline" },
  { key: "account-issue", label: "Account issue", icon: "person-outline" },
  { key: "other", label: "Other", icon: "help-circle-outline" },
];

export interface ContactSupportSubmission {
  problemType: ProblemType | null;
  message: string;
  attachmentUri?: string;
}

type ContactSupportScreenProps = {
  onBack?: () => void;
  tabBarHeight?: number;
  emailAddress?: string;
  hotlineNumber?: string;
  onAttachFile?: () => Promise<string | undefined> | string | undefined;
  onSubmit?: (data: ContactSupportSubmission) => Promise<void> | void;
};

export default function ContactSupportScreen({
  onBack,
  tabBarHeight = 0,
  emailAddress = "support@ecochain.gov.ph",
  hotlineNumber = "(02) 8888-4321",
  onAttachFile,
  onSubmit,
}: ContactSupportScreenProps) {
  const insets = useSafeAreaInsets();
  const bottomClearance = insets.bottom + tabBarHeight;

  const [problemType, setProblemType] = useState<ProblemType | null>(null);
  const [message, setMessage] = useState("");
  const [attachmentUri, setAttachmentUri] = useState<string | undefined>();
  const [submitting, setSubmitting] = useState(false);

  const canSubmit = problemType !== null && message.trim().length > 0 && !submitting;

  const channels: ContactChannel[] = [
    {
      key: "email",
      label: "Email Support",
      detail: emailAddress,
      icon: "mail-outline",
      onPress: () => Linking.openURL(`mailto:${emailAddress}`),
    },
    {
      key: "hotline",
      label: "CEMO Hotline",
      detail: hotlineNumber,
      icon: "call-outline",
      onPress: () =>
        Linking.openURL(`tel:${hotlineNumber.replace(/[^\d+]/g, "")}`),
    },
  ];

  const handleAttach = async () => {
    const uri = await onAttachFile?.();
    if (uri) setAttachmentUri(uri);
  };

  const handleSubmit = async () => {
    if (!canSubmit) return;
    setSubmitting(true);
    try {
      await onSubmit?.({
        problemType,
        message: message.trim(),
        attachmentUri,
      });
    } finally {
      setSubmitting(false);
    }
  };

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
      keyboardShouldPersistTaps="handled"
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
          <Text style={styles.headerTitle}>Contact Support</Text>
          <Text style={styles.headerSubtitle}>
            Reach us directly, or tell us whats wrong
          </Text>
        </View>
      </View>

      {/* Quick contact channels */}
      <View style={styles.channelList}>
        {channels.map((channel) => (
          <TouchableOpacity
            key={channel.key}
            style={styles.channelCard}
            onPress={channel.onPress}
            activeOpacity={0.7}
          >
            <View style={styles.channelIconWrap}>
              <Ionicons name={channel.icon} size={moderateScale(20)} color={ACCENT_TEXT} />
            </View>
            <View style={styles.channelTextWrap}>
              <Text style={styles.channelLabel}>{channel.label}</Text>
              <Text style={styles.channelDetail}>{channel.detail}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {/* Unified problem type + message form */}
      <View style={styles.formCard}>
        <Text style={styles.sectionTitle}>WHATS THIS ABOUT?</Text>
        <View style={styles.problemGrid}>
          {PROBLEM_TYPES.map((option) => {
            const isSelected = problemType === option.key;
            return (
              <TouchableOpacity
                key={option.key}
                style={[styles.problemCard, isSelected && styles.problemCardSelected]}
                onPress={() => setProblemType(option.key)}
                activeOpacity={0.7}
              >
                <Ionicons
                  name={option.icon}
                  size={moderateScale(18)}
                  color={isSelected ? ACCENT_TEXT : "#9CA3AF"}
                />
                <Text
                  style={[
                    styles.problemLabel,
                    isSelected && styles.problemLabelSelected,
                  ]}
                >
                  {option.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={[styles.sectionTitle, styles.fieldSpacing]}>MESSAGE</Text>
        <TextInput
          value={message}
          onChangeText={setMessage}
          placeholder="Describe your concern or what happened..."
          placeholderTextColor={ACCENT_BODY_TEXT}
          style={styles.textArea}
          multiline
          textAlignVertical="top"
        />

        <TouchableOpacity
          style={styles.attachButton}
          onPress={handleAttach}
          activeOpacity={0.6}
        >
          <Ionicons name="add" size={moderateScale(16)} color="#9CA3AF" />
          <Text style={styles.attachButtonText}>
            {attachmentUri ? "Screenshot attached" : "Attach a screenshot or photo"}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Submit */}
      <TouchableOpacity
        style={[styles.submitButton, !canSubmit && styles.submitButtonDisabled]}
        onPress={handleSubmit}
        disabled={!canSubmit}
        activeOpacity={0.85}
      >
        {submitting ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text
            style={[
              styles.submitButtonText,
              !canSubmit && styles.submitButtonTextDisabled,
            ]}
          >
            Send Message
          </Text>
        )}
      </TouchableOpacity>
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

  channelList: {
    gap: verticalScale(12),
    marginTop: verticalScale(8),
    marginBottom: verticalScale(20),
  },

  channelCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: scale(16),
    padding: scale(14),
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

  channelIconWrap: {
    width: scale(40),
    height: scale(40),
    borderRadius: scale(14),
    backgroundColor: ACCENT_LIGHT,
    alignItems: "center",
    justifyContent: "center",
    marginRight: scale(14),
  },

  channelTextWrap: {
    flex: 1,
  },

  channelLabel: {
    fontSize: moderateScale(15),
    fontWeight: "700",
    color: "#1D1D1D",
  },

  channelDetail: {
    fontSize: moderateScale(12.5),
    color: "#9CA3AF",
    marginTop: verticalScale(3),
  },

  formCard: {
    backgroundColor: "#fff",
    borderRadius: scale(18),
    padding: scale(16),
    marginBottom: verticalScale(20),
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

  sectionTitle: {
    fontSize: moderateScale(12),
    fontWeight: "600",
    color: "#9CA3AF",
    letterSpacing: 0.5,
    marginBottom: verticalScale(10),
  },

  fieldSpacing: {
    marginTop: verticalScale(18),
  },

  problemGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: scale(10),
  },

  problemCard: {
    width: "47%",
    borderRadius: scale(14),
    borderWidth: 1.5,
    borderColor: "#F1F2F4",
    backgroundColor: "#fff",
    paddingVertical: verticalScale(14),
    paddingHorizontal: scale(12),
  },

  problemCardSelected: {
    borderColor: ACCENT,
    backgroundColor: ACCENT_LIGHT,
  },

  problemLabel: {
    fontSize: moderateScale(13.5),
    fontWeight: "700",
    color: "#1D1D1D",
    marginTop: verticalScale(8),
  },

  problemLabelSelected: {
    color: ACCENT_TEXT,
  },

  // Was a dark (#1D1D1D bg, white text) input — now a light blue card
  // matching AboutUsScreen's hero card treatment, with dark readable text
  // for what's typed and a blue-gray placeholder.
  textArea: {
    backgroundColor: ACCENT_LIGHT,
    borderRadius: scale(12),
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(14),
    fontSize: moderateScale(14),
    color: "#1D1D1D",
    minHeight: verticalScale(90),
  },

  attachButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "#D1D5DB",
    borderRadius: scale(12),
    paddingVertical: verticalScale(14),
    marginTop: verticalScale(14),
    gap: scale(6),
  },

  attachButtonText: {
    fontSize: moderateScale(13),
    color: "#9CA3AF",
    fontWeight: "500",
  },

  submitButton: {
    backgroundColor: ACCENT,
    borderRadius: scale(16),
    paddingVertical: verticalScale(16),
    alignItems: "center",
    justifyContent: "center",
    marginBottom: verticalScale(44),
  },

  submitButtonDisabled: {
    backgroundColor: DISABLED_BG,
  },

  submitButtonText: {
    fontSize: moderateScale(15.5),
    fontWeight: "700",
    color: "#fff",
  },

  submitButtonTextDisabled: {
    color: DISABLED_TEXT,
  },
});