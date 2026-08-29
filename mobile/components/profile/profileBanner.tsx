import React from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
} from "react-native";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import Ionicons from "@expo/vector-icons/Ionicons";

export interface ProfileBannerProps {
  name?: string | null;
  barangay?: string | null;
  city?: string | null;
  avatarUri?: string | null;
  isVerified?: boolean;
}

export default function ProfileBanner({
  name,
  barangay,
  city,
  avatarUri,
  isVerified = false,
}: ProfileBannerProps) {
  return (
    <View>
      <View className="mb-4 flex-row items-center justify-between">
        <Text className="text-[#111]" style={styles.headerTitle} maxFontSizeMultiplier={1.2}>
          Profile
        </Text>
      </View>

      <View className="items-center" style={styles.avatarSection}>
        <View style={styles.avatarWrapper}>
          {avatarUri ? (
            <Image source={{ uri: avatarUri }} style={styles.avatar} />
          ) : (
            <View className="items-center justify-center rounded-full bg-[#F3F4F6]" style={styles.avatar}>
              <Ionicons
                name="person"
                size={moderateScale(40)}
                color="#6B7280"
              />
            </View>
          )}

          {isVerified ? (
            <View style={styles.verifiedBadge}>
              <Ionicons
                name="checkmark-circle"
                size={moderateScale(20)}
                color="#3B82F6"
              />
            </View>
          ) : (
            <View style={styles.unverifiedBadge}>
              <Ionicons
                name="alert-circle"
                size={moderateScale(20)}
                color="#D97706"
              />
            </View>
          )}
        </View>

        <Text className="font-bold text-[#1D1D1D]" style={styles.name}>{name || "Guest"}</Text>
        <Text className="text-[#6B7280]" style={styles.barangay}>
          {[barangay, city].filter(Boolean).join(", ") || "Unknown"}
        </Text>

        {!isVerified && (
          <View className="rounded-lg bg-[#FEF3E2]" style={styles.unverifiedPill}>
            <Text className="font-semibold text-[#D97706]" style={styles.unverifiedPillText}>Unverified resident</Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  headerTitle: { fontSize: moderateScale(30) },

  avatarSection: {
    marginTop: verticalScale(8),
    marginBottom: verticalScale(20),
  },

avatarWrapper: {
  width: scale(96),
  height: scale(96),
  borderRadius: scale(48),
  backgroundColor: "transparent",
  alignItems: "center",
  justifyContent: "center",
  marginBottom: verticalScale(12),
},

  avatar: {
    width: scale(88),
    height: scale(88),
    borderRadius: scale(44),
  },


  verifiedBadge: {
    position: "absolute",
    right: -scale(2),
    bottom: -scale(2),
    backgroundColor: "#fff",
    borderRadius: scale(12),
    padding: scale(1),
  },

  unverifiedBadge: {
    position: "absolute",
    right: -scale(2),
    bottom: -scale(2),
    backgroundColor: "#fff",
    borderRadius: scale(12),
    padding: scale(1),
  },

  unverifiedPill: {
    marginTop: verticalScale(6),
    backgroundColor: "#FEF3E2",
    borderRadius: scale(10),
    paddingVertical: verticalScale(3),
    paddingHorizontal: scale(10),
  },

  unverifiedPillText: {
    fontSize: moderateScale(11.5),
    fontWeight: "600",
    color: "#D97706",
  },

  name: {
    fontSize: moderateScale(20),
    fontWeight: "700",
    color: "#1D1D1D",
  },

  barangay: {
    fontSize: moderateScale(13),
    color: "#6B7280",
    marginTop: verticalScale(2),
  },

});
