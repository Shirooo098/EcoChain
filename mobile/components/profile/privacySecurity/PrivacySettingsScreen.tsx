import React, { useState } from "react";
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

const ACCENT = "#2F5D8A";

type Visibility = "public" | "community" | "private";

interface VisibilityOption {
  key: Visibility;
  label: string;
  subtitle: string;
}

const VISIBILITY_OPTIONS: VisibilityOption[] = [
  {
    key: "public",
    label: "Public",
    subtitle: "Anyone in EcoLekta can view your profile and see you on the leaderboard",
  },
  {
    key: "community",
    label: "Community only",
    subtitle: "Only residents in your barangay can see you on the leaderboard",
  },
  {
    key: "private",
    label: "Private",
    subtitle: "Hide your profile and rank entirely — you won't appear on the leaderboard",
  },
];

type PrivacySettingsScreenProps = {
  onBack?: () => void;
  tabBarHeight?: number;
  initialVisibility?: Visibility;
  onSave?: (settings: { visibility: Visibility }) => void;
};

export default function PrivacySettingsScreen({
  onBack,
  tabBarHeight = 0,
  initialVisibility = "community",
  onSave,
}: PrivacySettingsScreenProps) {
  const insets = useSafeAreaInsets();
  const bottomClearance = insets.bottom + tabBarHeight;

  const [visibility, setVisibility] = useState<Visibility>(initialVisibility);

  const [syncedVisibility, setSyncedVisibility] =
    useState<Visibility>(initialVisibility);

  // Re-sync when the saved value changes from the parent (e.g. after a
  // successful save or a refetch). Updating state during render like this
  // is the pattern React recommends instead of an effect.
  if (initialVisibility !== syncedVisibility) {
    setSyncedVisibility(initialVisibility);
    setVisibility(initialVisibility);
  }

  const hasChanges = visibility !== initialVisibility;

  const handleSave = () => {
    if (!hasChanges) return;
    onSave?.({ visibility });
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
          <Text style={styles.headerTitle}>Privacy settings</Text>
          <Text style={styles.headerSubtitle}>Control what the community sees</Text>
        </View>
      </View>

      {/* Profile visibility */}
      <Text style={styles.sectionLabel}>Profile visibility</Text>
      <View style={styles.card}>
        {VISIBILITY_OPTIONS.map((option, i) => {
          const isSelected = visibility === option.key;
          const isLast = i === VISIBILITY_OPTIONS.length - 1;

          return (
            <TouchableOpacity
              key={option.key}
              style={[styles.row, !isLast && styles.rowBorder]}
              activeOpacity={0.6}
              onPress={() => setVisibility(option.key)}
              accessibilityRole="radio"
              accessibilityState={{ selected: isSelected }}
            >
              <View style={styles.rowTextWrap}>
                <Text style={styles.rowLabel}>{option.label}</Text>
                <Text style={styles.rowSubtitle}>{option.subtitle}</Text>
              </View>

              <View
                style={[styles.radioOuter, isSelected && styles.radioOuterSelected]}
              >
                {isSelected && (
                  <Ionicons name="checkmark" size={moderateScale(13)} color="#fff" />
                )}
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Save button — dimmed and non-interactive until the selection
          actually differs from what's currently saved. */}
      <TouchableOpacity
        style={[styles.saveBtn, !hasChanges && styles.saveBtnDisabled]}
        activeOpacity={hasChanges ? 0.85 : 1}
        onPress={handleSave}
        disabled={!hasChanges}
        accessibilityRole="button"
        accessibilityLabel="Save privacy settings"
        accessibilityState={{ disabled: !hasChanges }}
      >
        <Text style={[styles.saveBtnText, !hasChanges && styles.saveBtnTextDisabled]}>
          Save privacy settings
        </Text>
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

  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: scale(14),
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "#DDE4EE",
    overflow: "hidden",
    marginBottom: verticalScale(18),
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: verticalScale(13),
    paddingHorizontal: scale(14),
  },
  rowBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#E3E8EF",
  },
  rowTextWrap: { flex: 1, marginRight: scale(12) },
  rowLabel: {
    fontSize: moderateScale(13),
    fontWeight: "600",
    color: "#1A2230",
    marginBottom: verticalScale(2),
  },
  rowSubtitle: {
    fontSize: moderateScale(11),
    lineHeight: moderateScale(16),
    color: "#6B7A90",
  },

  radioOuter: {
    width: scale(22),
    height: scale(22),
    borderRadius: scale(11),
    borderWidth: 1.5,
    borderColor: "#C9D2DF",
    alignItems: "center",
    justifyContent: "center",
  },
  radioOuterSelected: {
    backgroundColor: ACCENT,
    borderColor: ACCENT,
  },

  saveBtn: {
    backgroundColor: "#141D2B",
    borderRadius: 12,
    paddingVertical: verticalScale(14),
    alignItems: "center",
    justifyContent: "center",
    marginBottom: verticalScale(24),
  },
  saveBtnDisabled: { backgroundColor: "#D5DCE7" },
  saveBtnText: { fontSize: moderateScale(14), fontWeight: "600", color: "#FFFFFF" },
  saveBtnTextDisabled: { color: "#8892A2" },
});