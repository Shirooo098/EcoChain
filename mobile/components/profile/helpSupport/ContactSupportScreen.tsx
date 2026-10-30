import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Linking,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import Ionicons from "@expo/vector-icons/Ionicons";

const ACCENT = "#2F5D8A";

// Generalized to what actually happens inside the phone app — the app
// doesn't have its own kiosk-hardware or pickup-scheduling functions, so
// those aren't things a "contact support" message from the app should be
// categorized under.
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
  { key: "wrong-points", label: "Wrong points", icon: "star-outline" },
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
  hotlineNumber = "(02) 8658-7849",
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

  // Live Chat removed — email and hotline are the two real ways to reach
  // CEMO support from the app right now.
  const channels: ContactChannel[] = [
    {
      key: "email",
      label: "Email support",
      detail: emailAddress,
      icon: "mail-outline",
      onPress: () => Linking.openURL(`mailto:${emailAddress}`),
    },
    {
      key: "hotline",
      label: "CEMO hotline",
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
      style={styles.root}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: insets.top + verticalScale(6),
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
          activeOpacity={0.6}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Ionicons name="arrow-back" size={moderateScale(20)} color="#1A2230" />
        </TouchableOpacity>
        <View>
          <Text style={styles.headerTitle}>Contact support</Text>
          <Text style={styles.headerSubtitle}>
            Reach us directly, or tell us whats wrong
          </Text>
        </View>
      </View>

      {/* Quick contact channels */}
      <Text style={styles.sectionLabel}>Reach us directly</Text>
      <View style={styles.card}>
        {channels.map((channel, i) => {
          const isLast = i === channels.length - 1;

          return (
            <TouchableOpacity
              key={channel.key}
              style={[styles.menuItem, !isLast && styles.menuItemBorder]}
              onPress={channel.onPress}
              activeOpacity={0.6}
            >
              <Ionicons
                name={channel.icon}
                size={moderateScale(18)}
                color="#3C4350"
                style={styles.menuIcon}
              />
              <View style={styles.textContainer}>
                <Text style={styles.menuLabel}>{channel.label}</Text>
                <Text style={styles.menuSubtitle}>{channel.detail}</Text>
              </View>
              <Ionicons
                name="chevron-forward"
                size={moderateScale(16)}
                color="#B8BEC8"
              />
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Problem type + message form */}
      <Text style={[styles.sectionLabel, styles.sectionGap]}>Whats this about?</Text>
      <View style={[styles.card, styles.formCard]}>
        <View style={styles.problemGrid}>
          {PROBLEM_TYPES.map((option) => {
            const isSelected = problemType === option.key;

            return (
              <TouchableOpacity
                key={option.key}
                style={[styles.problemCard, isSelected && styles.problemCardSelected]}
                onPress={() => setProblemType(option.key)}
                activeOpacity={0.7}
                accessibilityRole="radio"
                accessibilityState={{ selected: isSelected }}
              >
                <Ionicons
                  name={option.icon}
                  size={moderateScale(18)}
                  color={isSelected ? ACCENT : "#8892A2"}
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

        <Text style={[styles.fieldLabel, styles.fieldSpacing]}>Message</Text>
        <TextInput
          value={message}
          onChangeText={setMessage}
          placeholder="Describe your concern or what happened..."
          placeholderTextColor="#A3ADBB"
          style={styles.textArea}
          multiline
          textAlignVertical="top"
        />

        <TouchableOpacity
          style={styles.attachButton}
          onPress={handleAttach}
          activeOpacity={0.6}
        >
          <Ionicons
            name={attachmentUri ? "checkmark-circle-outline" : "add"}
            size={moderateScale(16)}
            color={attachmentUri ? ACCENT : "#8892A2"}
          />
          <Text
            style={[styles.attachButtonText, !!attachmentUri && { color: ACCENT }]}
          >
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
        accessibilityRole="button"
        accessibilityLabel="Send message"
        accessibilityState={{ disabled: !canSubmit }}
      >
        {submitting ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text
            style={[styles.submitButtonText, !canSubmit && styles.submitButtonTextDisabled]}
          >
            Send message
          </Text>
        )}
      </TouchableOpacity>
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

  sectionLabel: {
    fontSize: moderateScale(11),
    fontWeight: "500",
    color: "#6B7A90",
    marginLeft: scale(4),
    marginBottom: verticalScale(6),
  },
  sectionGap: { marginTop: verticalScale(18) },

  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: scale(14),
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "#DDE4EE",
    overflow: "hidden",
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: verticalScale(11),
    paddingHorizontal: scale(14),
  },
  menuItemBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#E3E8EF",
  },
  menuIcon: { width: scale(22), marginRight: scale(10) },
  textContainer: { flex: 1, paddingRight: scale(8) },
  menuLabel: { fontSize: moderateScale(13), fontWeight: "600", color: "#1A2230" },
  menuSubtitle: {
    fontSize: moderateScale(11),
    color: "#6B7A90",
    marginTop: verticalScale(2),
  },

  formCard: {
    padding: scale(14),
    marginBottom: verticalScale(18),
  },
  fieldLabel: {
    fontSize: moderateScale(11),
    fontWeight: "500",
    color: "#6B7A90",
    marginBottom: verticalScale(6),
    marginLeft: scale(2),
  },
  fieldSpacing: { marginTop: verticalScale(16) },

  problemGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: scale(10),
  },
  problemCard: {
    width: "47%",
    borderRadius: scale(12),
    borderWidth: 1,
    borderColor: "#DDE4EE",
    backgroundColor: "#FFFFFF",
    paddingVertical: verticalScale(12),
    paddingHorizontal: scale(12),
  },
  problemCardSelected: {
    borderColor: ACCENT,
    backgroundColor: "#EEF3FA",
  },
  problemLabel: {
    fontSize: moderateScale(12.5),
    fontWeight: "600",
    color: "#1A2230",
    marginTop: verticalScale(8),
  },
  problemLabelSelected: { color: ACCENT },

  textArea: {
    backgroundColor: "#F3F6FB",
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "#DDE4EE",
    borderRadius: scale(10),
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(11),
    fontSize: moderateScale(13),
    color: "#1A2230",
    minHeight: verticalScale(90),
  },

  attachButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "#C9D2DF",
    borderRadius: scale(10),
    paddingVertical: verticalScale(12),
    marginTop: verticalScale(12),
    gap: scale(6),
  },
  attachButtonText: {
    fontSize: moderateScale(12),
    color: "#6B7A90",
    fontWeight: "500",
  },

  submitButton: {
    backgroundColor: "#141D2B",
    borderRadius: 12,
    paddingVertical: verticalScale(14),
    alignItems: "center",
    justifyContent: "center",
    marginBottom: verticalScale(34),
  },
  submitButtonDisabled: { backgroundColor: "#D5DCE7" },
  submitButtonText: { fontSize: moderateScale(14), fontWeight: "600", color: "#FFFFFF" },
  submitButtonTextDisabled: { color: "#8892A2" },
});