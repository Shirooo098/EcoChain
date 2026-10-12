import React from "react";
import { View, Text, Image, StyleSheet, TouchableOpacity } from "react-native";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter } from "expo-router";

export interface ProfileBannerProps {
  name?: string | null;
  barangay?: string | null;
  city?: string | null;
  avatarUri?: string | null;
  isVerified?: boolean;
  onEdit?: () => void;
}

export default function ProfileBanner({
  name,
  barangay,
  city,
  avatarUri,
  isVerified = false,
  onEdit,
}: ProfileBannerProps) {
  const router = useRouter();
  const displayName = name || "Guest";
  const location = [barangay, city].filter(Boolean).join(", ") || "Unknown";

  return (
    <View>
      {/* Header row */}
      <View style={styles.header}>
        <Text style={styles.headerTitle} maxFontSizeMultiplier={1.2}>
          Profile
        </Text>
        <TouchableOpacity
          style={styles.editBtn}
          activeOpacity={0.6}
          onPress={onEdit ?? (() => router.push("/profile/account-settings"))}
          accessibilityRole="button"
          accessibilityLabel="Edit profile"
        >
          <Ionicons
            name="pencil-outline"
            size={moderateScale(14)}
            color="#2F5D8A"
          />
          <Text style={styles.editText}>Edit</Text>
        </TouchableOpacity>
      </View>

      {/* Identity row */}
      <View style={styles.identity}>
        <View style={styles.avatarWrapper}>
          {avatarUri ? (
            <Image source={{ uri: avatarUri }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatar, styles.avatarFallback]}>
              <Text style={styles.avatarInitial}>
                {displayName.charAt(0).toUpperCase()}
              </Text>
            </View>
          )}

          <View style={styles.badge}>
            <Ionicons
              name={isVerified ? "checkmark-circle" : "alert-circle"}
              size={moderateScale(17)}
              color={isVerified ? "#2F5D8A" : "#D97706"}
            />
          </View>
        </View>

        <View style={styles.info}>
          <Text style={styles.name} numberOfLines={1}>
            {displayName}
          </Text>
          <View style={styles.locationRow}>
            <Ionicons
              name="location-outline"
              size={moderateScale(13)}
              color="#6B7A90"
            />
            <Text style={styles.location} numberOfLines={1}>
              {location}
            </Text>
          </View>

          {!isVerified && (
            <View style={styles.unverifiedPill}>
              <Text style={styles.unverifiedPillText}>Unverified resident</Text>
            </View>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: verticalScale(16),
  },
  headerTitle: {
    fontSize: moderateScale(21),
    fontWeight: "700",
    color: "#1A2230",
  },
editBtn: {
  width: 68,
  height: 38,
  borderRadius: 12,
  backgroundColor: "#FFFFFF",
  borderWidth: 1,
  borderColor: "#DDE4EE",
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "center",
  gap: scale(4),

  shadowColor: "#1A2230",
  shadowOpacity: 0.08,
  shadowRadius: 8,
  shadowOffset: {
    width: 0,
    height: 3,
  },
  elevation: 3,
},
  editText: {
    fontSize: moderateScale(13),
    fontWeight: "500",
    color: "#2F5D8A",
  },

  identity: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: verticalScale(18),
  },
  avatarWrapper: { marginRight: scale(14) },
  avatar: {
    width: scale(56),
    height: scale(56),
    borderRadius: scale(28),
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
  badge: {
    position: "absolute",
    right: -scale(2),
    bottom: -scale(2),
    backgroundColor: "#FFFFFF",
    borderRadius: scale(12),
    padding: scale(1),
  },

  info: { flex: 1 },
  name: { fontSize: moderateScale(20), fontWeight: "700", color: "#1A2230" },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: scale(4),
    marginTop: verticalScale(3),
  },
  location: { fontSize: moderateScale(12), color: "#6B7A90", flexShrink: 1 },

  unverifiedPill: {
    alignSelf: "flex-start",
    marginTop: verticalScale(6),
    backgroundColor: "#FEF3E2",
    borderRadius: scale(10),
    paddingVertical: verticalScale(3),
    paddingHorizontal: scale(10),
  },
  unverifiedPillText: {
    fontSize: moderateScale(11),
    fontWeight: "600",
    color: "#D97706",
  },
});
