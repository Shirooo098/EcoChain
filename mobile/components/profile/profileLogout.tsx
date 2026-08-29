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
        className="flex-row items-center justify-center rounded-xl bg-[#F86F63]"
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
        <Text className="font-semibold text-white" style={styles.signOutText}>Sign Out</Text>
      </TouchableOpacity>

      {/* Only ONE source of bottom spacing now — tabBarHeight plus a fixed
          cushion — instead of a stylesheet value that was being silently
          overridden by this inline one. This is what actually clears the
          tab bar instead of running behind it. */}
      <Text
        className="text-center text-[#B0B6BE]"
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
    paddingVertical: verticalScale(14),
    marginBottom: verticalScale(16),
  },

  signOutText: {
    fontSize: moderateScale(15),
  },

  footerText: {
    fontSize: moderateScale(12),
  },
});
