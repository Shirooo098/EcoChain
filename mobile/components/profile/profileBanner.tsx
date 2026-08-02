import React from "react";
import { View, Text, Image, StyleSheet } from "react-native";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import Ionicons from "@expo/vector-icons/Ionicons";

export interface ProfileBannerProps {
  name?: string | null;
  barangay?: string | null;
  avatarUri?: string | null;
  isVerified?: boolean;
}

export default function ProfileBanner({
  name,
  barangay,
  avatarUri,
  isVerified = true,
}: ProfileBannerProps) {
  return (
    <View>
      <Text style={styles.headerTitle} maxFontSizeMultiplier={1.2}>
        Profile
      </Text>

      <View style={styles.avatarSection}>
        <View style={styles.avatarWrapper}>
          {avatarUri ? (
            <Image source={{ uri: avatarUri }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatar, styles.avatarPlaceholder]}>
              <Ionicons
                name="person"
                size={moderateScale(40)}
                color="#6B7280"
              />
            </View>
          )}
          {isVerified && (
            <View style={styles.verifiedBadge}>
              <Ionicons
                name="checkmark-circle"
                size={moderateScale(20)}
                color="#3B82F6"
              />
            </View>
          )}
        </View>

        <Text style={styles.name}>{name || "Guest"}</Text>
        <Text style={styles.barangay}>{barangay || "Brgy. Unknown"}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  headerTitle: {
    fontSize: moderateScale(30),
    fontWeight: "700",
    marginBottom: verticalScale(18),
    color: "#111",
  },

  avatarSection: {
    alignItems: "center",
    marginTop: verticalScale(8),
    marginBottom: verticalScale(20),
  },

  avatarWrapper: {
    width: scale(96),
    height: scale(96),
    borderRadius: scale(48),
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: verticalScale(12),
  },

  avatar: {
    width: scale(88),
    height: scale(88),
    borderRadius: scale(44),
  },

  avatarPlaceholder: {
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
  },

  verifiedBadge: {
    position: "absolute",
    right: -scale(2),
    bottom: -scale(2),
    backgroundColor: "#fff",
    borderRadius: scale(12),
    padding: scale(1),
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