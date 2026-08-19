import React from "react";
import { TouchableOpacity, Text, StyleSheet, Alert } from "react-native";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import Ionicons from "@expo/vector-icons/Ionicons";

export interface ProfileLogoutProps {
  onSignOut?: () => void;
  tabBarHeight?: number;
  version?: string;
  orgLabel?: string;
}

export default function ProfileLogout({
  onSignOut,
  tabBarHeight = 0,
  version = "v2.4.1",
  orgLabel = "CEMO Marikina City",
}: ProfileLogoutProps) {
  const handleSignOut = () => {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      {
        text: "Cancel",
        style: "cancel",
      },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: () => onSignOut?.(),
      },
    ]);
  };

  return (
    <>
      <TouchableOpacity
        style={styles.signOutButton}
        onPress={handleSignOut}
        activeOpacity={0.7}
      >
        <Ionicons
          name="log-out-outline"
          size={moderateScale(18)}
          color="#ffffff"
          style={{ marginRight: scale(6) }}
        />
        <Text style={styles.signOutText}>Sign Out</Text>
      </TouchableOpacity>

      {/* Only ONE source of bottom spacing now — tabBarHeight plus a fixed
          cushion — instead of a stylesheet value that was being silently
          overridden by this inline one. This is what actually clears the
          tab bar instead of running behind it. */}
      <Text
        style={[
          styles.footerText,
          { marginBottom: tabBarHeight + verticalScale(65) },
        ]}
      >
        EcoChain {version} · {orgLabel}
      </Text>
    </>
  );
}

const styles = StyleSheet.create({
  signOutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F86F63",
    borderRadius: scale(12),
    paddingVertical: verticalScale(14),
    marginBottom: verticalScale(16),
  },

  signOutText: {
    fontSize: moderateScale(15),
    fontWeight: "600",
    color: "#ffffff",
  },

  footerText: {
    textAlign: "center",
    fontSize: moderateScale(12),
    color: "#B0B6BE",
  },
});