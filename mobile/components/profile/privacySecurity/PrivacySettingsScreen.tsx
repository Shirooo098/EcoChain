import React, { useState } from "react";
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

const ACCENT = "#6FA8DC";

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

  React.useEffect(() => {
    setVisibility(initialVisibility);
  }, [initialVisibility]);

  const hasChanges = visibility !== initialVisibility;

  const handleSave = () => {
    if (!hasChanges) return;
    onSave?.({ visibility });
  };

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
          <Text className="font-bold text-[#1D1D1D]" style={styles.headerTitle}>Privacy Settings</Text>
          <Text className="text-[#9CA3AF]" style={styles.headerSubtitle}>Control what the community sees</Text>
        </View>
      </View>

      {/* Profile visibility */}
      <Text className="ml-1 text-xs font-semibold tracking-wide text-[#9CA3AF]" style={styles.sectionTitle}>PROFILE VISIBILITY</Text>
      <View className="rounded-xl bg-white px-3" style={styles.card}>
        {VISIBILITY_OPTIONS.map((option, i) => {
          const isSelected = visibility === option.key;
          return (
            <TouchableOpacity
              key={option.key}
              className={`${i !== VISIBILITY_OPTIONS.length - 1 ? "border-b border-[#F1F2F4] " : ""}flex-row items-center`}
              activeOpacity={0.6}
              onPress={() => setVisibility(option.key)}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
            >
              <View className="mr-3 flex-1" style={styles.rowTextWrap}>
                <Text className="font-bold text-[#1D1D1D]" style={styles.rowLabel}>{option.label}</Text>
                <Text className="text-[#9CA3AF]" style={styles.rowSubtitle}>{option.subtitle}</Text>
              </View>

              <View
                style={[styles.radioOuter, isSelected && styles.radioOuterSelected]}
              >
                {isSelected && (
                  <Ionicons name="checkmark" size={moderateScale(14)} color="#fff" />
                )}
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Save button — grayed out and non-interactive until the selection
          actually differs from what's currently saved. */}
      <TouchableOpacity
        className="items-center justify-center rounded-xl"
        style={[styles.saveBtn, !hasChanges && { backgroundColor: "#E5E7EB" }]}
        activeOpacity={hasChanges ? 0.85 : 1}
        onPress={handleSave}
        disabled={!hasChanges}
        accessibilityRole="button"
        accessibilityLabel="Save privacy settings"
        accessibilityState={{ disabled: !hasChanges }}
      >
        <Text
          className="font-bold text-white"
          style={[styles.saveBtnText, !hasChanges && { color: "#9CA3AF" }]}
        >
          Save Privacy Settings
        </Text>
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

  sectionTitle: {
    fontSize: moderateScale(12),
    fontWeight: "600",
    color: "#9CA3AF",
    letterSpacing: 0.5,
    marginTop: verticalScale(8),
    marginBottom: verticalScale(8),
    marginLeft: scale(4),
  },

  card: {
    backgroundColor: "#fff",
    borderRadius: scale(12),
    paddingHorizontal: scale(12),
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

  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: verticalScale(15),
  },


  rowTextWrap: {
    flex: 1,
    marginRight: scale(12),
  },

  rowLabel: {
    fontSize: moderateScale(15),
    fontWeight: "700",
    color: "#1D1D1D",
    marginBottom: verticalScale(2),
  },

  rowSubtitle: {
    fontSize: moderateScale(12.5),
    color: "#9CA3AF",
    lineHeight: moderateScale(17),
  },

  radioOuter: {
    width: scale(24),
    height: scale(24),
    borderRadius: scale(12),
    borderWidth: 1.5,
    borderColor: "#D1D5DB",
    alignItems: "center",
    justifyContent: "center",
  },

  radioOuterSelected: {
    backgroundColor: ACCENT,
    borderColor: ACCENT,
  },

  saveBtn: {
    backgroundColor: ACCENT,
    borderRadius: scale(12),
    paddingVertical: verticalScale(16),
    alignItems: "center",
    justifyContent: "center",
    marginBottom: verticalScale(24),
  },


  saveBtnText: {
    fontSize: moderateScale(15.5),
    fontWeight: "700",
    color: "#fff",
  },

});
