import React from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import Ionicons from "@expo/vector-icons/Ionicons";
import FontAwesome5 from "@expo/vector-icons/FontAwesome5";


interface SettingsItem {
  key: string;
  label: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
  rightText?: string;
  danger?: boolean;
  onPress?: () => void;
}

interface SettingsSection {
  key: string;
  title: string;
  items: SettingsItem[];
}

type AccountSettingsScreenProps = {
  onBack?: () => void;
  name?: string;
  email?: string;
  avatarUrl?: string;
  isVerified?: boolean;
  onEditProfile?: () => void;
  onPersonalInformation?: () => void;
  onChangePassword?: () => void;
  onLinkedAccounts?: () => void;
  onDeactivateAccount?: () => void;
  linkedAccountsCount?: number;
  passwordLastChangedDays?: number;
};

export default function AccountSettingsScreen({
  onBack,
  name = "Guest",
  email = "",
  avatarUrl,
  isVerified = false,
  onEditProfile,
  onPersonalInformation,
  onChangePassword,
  onLinkedAccounts,
  onDeactivateAccount,
  linkedAccountsCount = 1,
  passwordLastChangedDays = 42,
}: AccountSettingsScreenProps) {
  const insets = useSafeAreaInsets();

  const sections: SettingsSection[] = [
    {
      key: "profile",
      title: "PROFILE",
      items: [
        {
          key: "edit-profile",
          label: "Edit Profile",
          subtitle: "Name, photo, and barangay",
          icon: "person-outline",
          onPress: onEditProfile,
        },
       
      ],
    },
    {
      key: "sign-in",
      title: "SIGN-IN",
      items: [
        {
          key: "change-password",
          label: "Change Password",
          subtitle: `Last changed ${passwordLastChangedDays} days ago`,
          icon: "key-outline",
          onPress: onChangePassword,
        },
        {
          key: "linked-accounts",
          label: "Linked Accounts",
          subtitle: "",
          icon: "link-outline",
          rightText: `${linkedAccountsCount} linked`,
          onPress: onLinkedAccounts,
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
          paddingBottom: insets.bottom + verticalScale(24),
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
          <Text className="font-bold text-[#1D1D1D]" style={styles.headerTitle}>Account Settings</Text>
          <Text className="text-[#9CA3AF]" style={styles.headerSubtitle}>Manage your EcoChain identity</Text>
        </View>
      </View>

      {/* Profile Card */}
      <View className="flex-row items-center rounded-2xl bg-white" style={styles.profileCard}>
        {avatarUrl ? (
          <Image source={{ uri: avatarUrl }} style={styles.avatar} />
        ) : (
          <View className="items-center justify-center bg-[#F3F4F6]" style={styles.avatar}>
            <Ionicons name="person" size={moderateScale(24)} color="#9CA3AF" />
          </View>
        )}
        <View className="flex-1" style={styles.profileInfo}>
          <Text className="font-bold text-[#1D1D1D]" style={styles.profileName}>{name}</Text>
          {!!email && <Text className="text-[#9CA3AF]" style={styles.profileEmail}>{email}</Text>}

          {isVerified ? (
            <View style={styles.verifiedBadge}>
              <Ionicons
                name="checkmark-circle-outline"
                size={moderateScale(13)}
                color="#16A34A"
              />
              <Text style={styles.verifiedBadgeText}>Verified resident</Text>
            </View>
          ) : (
            <View style={styles.unverifiedBadge}>
              <Ionicons
                name="alert-circle-outline"
                size={moderateScale(13)}
                color="#D97706"
              />
              <Text style={styles.unverifiedBadgeText}>Not verified</Text>
            </View>
          )}
        </View>
      </View>

      {/* Sections */}
      {sections.map((section) => (
        <View key={section.key} style={styles.sectionWrap}>
          <Text className="ml-1 text-xs font-semibold tracking-wide text-[#9CA3AF]" style={styles.sectionTitle}>{section.title}</Text>
          <View className="rounded-2xl bg-white px-1" style={styles.card}>
            {section.items.map((item, i) => (
              <TouchableOpacity
                key={item.key}
                className={`${i !== section.items.length - 1 ? "border-b border-[#F1F2F4] " : ""}flex-row items-center px-3`}
                onPress={item.onPress}
                activeOpacity={0.6}
              >
                <View className="items-center justify-center rounded-2xl bg-[#F3F4F6]" style={styles.iconWrap}>
                  <Ionicons
                    name={item.icon}
                    size={moderateScale(18)}
                    color="#374151"
                  />
                </View>
                <View className="mr-2 flex-1" style={styles.rowTextWrap}>
                  <Text className="font-medium text-[#1D1D1D]" style={styles.rowLabel}>{item.label}</Text>
                  {!!item.subtitle && (
                    <Text className="text-[#9CA3AF]" style={styles.rowSubtitle} numberOfLines={2}>
                      {item.subtitle}
                    </Text>
                  )}
                </View>
                {item.rightText && (
                  <Text style={styles.rowRightText}>{item.rightText}</Text>
                )}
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

      {/* Danger Zone */}
      <View style={styles.sectionWrap}>
        <Text className="ml-1 text-xs font-semibold tracking-wide text-[#9CA3AF]" style={styles.sectionTitle}>DANGER ZONE</Text>
        <TouchableOpacity
          className="flex-row items-center rounded-2xl bg-white" style={styles.dangerCard}
          onPress={onDeactivateAccount}
          activeOpacity={0.6}
        >
          <View className="bg-[#FEECEC]" style={styles.iconWrap}>
            <FontAwesome5
              name="trash-alt"
              size={moderateScale(15)}
              color="#EF4444"
            />
          </View>
          <Text className="flex-1 font-medium text-[#EF4444]" style={styles.dangerLabel}>Deactivate Account</Text>
          <Ionicons
            name="chevron-forward"
            size={moderateScale(18)}
            color="#B0B6BE"
          />
        </TouchableOpacity>
        <Text style={styles.dangerHelperText}>
          Deactivating hides your profile from leaderboards. Eco points are
          preserved for 90 days.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({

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

  profileCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: scale(18),
    padding: scale(16),
    marginTop: verticalScale(8),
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

  avatar: {
    width: scale(56),
    height: scale(56),
    borderRadius: scale(28),
    marginRight: scale(14),
  },


  profileInfo: {
    flex: 1,
  },

  profileName: {
    fontSize: moderateScale(16),
    fontWeight: "700",
    color: "#1D1D1D",
  },

  profileEmail: {
    fontSize: moderateScale(13),
    color: "#9CA3AF",
    marginTop: verticalScale(2),
    marginBottom: verticalScale(8),
  },

  verifiedBadge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    backgroundColor: "#EAFBF0",
    borderRadius: scale(10),
    paddingVertical: verticalScale(4),
    paddingHorizontal: scale(8),
    marginTop: verticalScale(4),
  },

  verifiedBadgeText: {
    fontSize: moderateScale(11.5),
    fontWeight: "600",
    color: "#16A34A",
    marginLeft: scale(4),
  },

  unverifiedBadge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    backgroundColor: "#FEF3E2",
    borderRadius: scale(10),
    paddingVertical: verticalScale(4),
    paddingHorizontal: scale(8),
    marginTop: verticalScale(4),
  },

  unverifiedBadgeText: {
    fontSize: moderateScale(11.5),
    fontWeight: "600",
    color: "#D97706",
    marginLeft: scale(4),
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
    backgroundColor: "#fff",
    borderRadius: scale(18),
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
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: verticalScale(14),
    paddingHorizontal: scale(12),
  },

  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: "#F1F2F4",
  },

  iconWrap: {
    width: scale(36),
    height: scale(36),
    borderRadius: scale(18),
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
    marginRight: scale(12),
  },

  rowTextWrap: {
    flex: 1,
    marginRight: scale(8),
  },

  rowLabel: {
    fontSize: moderateScale(15),
    fontWeight: "500",
    color: "#1D1D1D",
    marginBottom: verticalScale(2),
  },

  rowSubtitle: {
    fontSize: moderateScale(12.5),
    color: "#9CA3AF",
  },

  rowRightText: {
    fontSize: moderateScale(13),
    color: "#D6A756",
    marginRight: scale(6),
  },

  dangerCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: scale(18),
    paddingVertical: verticalScale(14),
    paddingHorizontal: scale(12),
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


  dangerLabel: {
    flex: 1,
    fontSize: moderateScale(15),
    fontWeight: "500",
    color: "#EF4444",
  },

  dangerHelperText: {
    fontSize: moderateScale(12),
    color: "#9CA3AF",
    marginTop: verticalScale(10),
    marginHorizontal: scale(4),
    lineHeight: moderateScale(17),
    marginBottom: verticalScale(30),
  },
});
