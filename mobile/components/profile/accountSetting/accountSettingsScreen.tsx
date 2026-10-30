import React from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import Ionicons from "@expo/vector-icons/Ionicons";

interface SettingsItem {
  key: string;
  label: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
  rightText?: string;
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
      title: "Profile",
      items: [
        {
          key: "edit-profile",
          label: "Edit profile",
          subtitle: "Name, photo, and barangay",
          icon: "person-outline",
          onPress: onEditProfile,
        },
      ],
    },
    {
      key: "sign-in",
      title: "Sign-in",
      items: [
        {
          key: "change-password",
          label: "Change password",
          subtitle: `Last changed ${passwordLastChangedDays} days ago`,
          icon: "key-outline",
          onPress: onChangePassword,
        },
        {
          key: "linked-accounts",
          label: "Linked accounts",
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
      style={styles.root}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: insets.top + verticalScale(6),
          paddingBottom: insets.bottom + verticalScale(24),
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
          <Text style={styles.headerTitle}>Account settings</Text>
          <Text style={styles.headerSubtitle}>
            Manage your EcoChain identity
          </Text>
        </View>
      </View>

      {/* Profile card */}
      <View style={[styles.card, styles.profileCard]}>
        {avatarUrl ? (
          <Image source={{ uri: avatarUrl }} style={styles.avatar} />
        ) : (
          <View style={[styles.avatar, styles.avatarFallback]}>
            <Text style={styles.avatarInitial}>
              {(name || "G").charAt(0).toUpperCase()}
            </Text>
          </View>
        )}

        <View style={styles.profileInfo}>
          <Text style={styles.profileName} numberOfLines={1}>
            {name}
          </Text>
          {!!email && (
            <Text style={styles.profileEmail} numberOfLines={1}>
              {email}
            </Text>
          )}

          {isVerified ? (
            <View style={[styles.pill, styles.pillVerified]}>
              <Ionicons
                name="checkmark-circle-outline"
                size={moderateScale(13)}
                color="#2F5D8A"
              />
              <Text style={[styles.pillText, { color: "#2F5D8A" }]}>
                Verified resident
              </Text>
            </View>
          ) : (
            <View style={[styles.pill, styles.pillUnverified]}>
              <Ionicons
                name="alert-circle-outline"
                size={moderateScale(13)}
                color="#D97706"
              />
              <Text style={[styles.pillText, { color: "#D97706" }]}>
                Not verified
              </Text>
            </View>
          )}
        </View>
      </View>

      {/* Sections */}
      {sections.map((section) => (
        <View key={section.key} style={styles.sectionWrap}>
          <Text style={styles.sectionLabel}>{section.title}</Text>
          <View style={styles.card}>
            {section.items.map((item, i) => {
              const isLast = i === section.items.length - 1;

              return (
                <TouchableOpacity
                  key={item.key}
                  style={[styles.menuItem, !isLast && styles.menuItemBorder]}
                  onPress={item.onPress}
                  activeOpacity={0.6}
                >
                  <Ionicons
                    name={item.icon}
                    size={moderateScale(18)}
                    color="#3C4350"
                    style={styles.menuIcon}
                  />
                  <View style={styles.textContainer}>
                    <Text style={styles.menuLabel}>{item.label}</Text>
                    {!!item.subtitle && (
                      <Text style={styles.menuSubtitle} numberOfLines={1}>
                        {item.subtitle}
                      </Text>
                    )}
                  </View>
                  {!!item.rightText && (
                    <Text style={styles.rightText}>{item.rightText}</Text>
                  )}
                  <Ionicons
                    name="chevron-forward"
                    size={moderateScale(16)}
                    color="#B8BEC8"
                  />
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      ))}

      {/* Deactivate */}
      <TouchableOpacity
        style={[styles.card, styles.menuItem]}
        onPress={onDeactivateAccount}
        activeOpacity={0.6}
      >
        <Ionicons
          name="trash-outline"
          size={moderateScale(18)}
          color="#D93A3A"
          style={styles.menuIcon}
        />
        <Text style={styles.dangerLabel}>Deactivate account</Text>
      </TouchableOpacity>
      <Text style={styles.dangerHelperText}>
        Deactivating hides your profile from leaderboards. EcoPoints are kept
        for 90 days.
      </Text>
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
  },

  profileCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: scale(14),
    marginBottom: verticalScale(18),
  },
  avatar: {
    width: scale(54),
    height: scale(54),
    borderRadius: scale(27),
    marginRight: scale(14),
  },
  avatarFallback: {
    backgroundColor: "#DCE6F4",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarInitial: {
    fontSize: moderateScale(20),
    fontWeight: "600",
    color: "#1F3A5F",
  },
  profileInfo: { flex: 1 },
  profileName: {
    fontSize: moderateScale(15),
    fontWeight: "700",
    color: "#1A2230",
  },
  profileEmail: {
    fontSize: moderateScale(11),
    color: "#6B7A90",
    marginTop: verticalScale(2),
  },

  pill: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    borderRadius: 999,
    paddingVertical: verticalScale(3),
    paddingHorizontal: scale(8),
    marginTop: verticalScale(6),
  },
  pillVerified: { backgroundColor: "#DCE6F4" },
  pillUnverified: { backgroundColor: "#FEF3E2" },
  pillText: {
    fontSize: moderateScale(10.5),
    fontWeight: "600",
    marginLeft: scale(4),
  },

  sectionWrap: { marginBottom: verticalScale(18) },
  sectionLabel: {
    fontSize: moderateScale(11),
    fontWeight: "500",
    color: "#6B7A90",
    marginLeft: scale(4),
    marginBottom: verticalScale(6),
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
  menuLabel: {
    fontSize: moderateScale(13),
    fontWeight: "600",
    color: "#1A2230",
  },
  menuSubtitle: {
    fontSize: moderateScale(11),
    color: "#6B7A90",
    marginTop: verticalScale(2),
  },
  rightText: {
    fontSize: moderateScale(11),
    color: "#B7791F",
    marginRight: scale(6),
  },

  dangerLabel: {
    flex: 1,
    fontSize: moderateScale(13),
    fontWeight: "600",
    color: "#D93A3A",
  },
  dangerHelperText: {
    fontSize: moderateScale(11),
    lineHeight: moderateScale(16),
    color: "#6B7A90",
    marginTop: verticalScale(10),
    marginHorizontal: scale(4),
    marginBottom: verticalScale(30),
  },
});
