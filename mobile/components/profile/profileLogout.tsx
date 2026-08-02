import React from "react";
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  Alert,
} from "react-native";
import {
  scale,
  verticalScale,
  moderateScale,
} from "react-native-size-matters";
import Ionicons from "@expo/vector-icons/Ionicons";

export interface ProfileLogoutProps {
  onSignOut?: () => void;
  tabBarHeight?: number;
}

export default function ProfileLogout({
  onSignOut,
  tabBarHeight = 0,
}: ProfileLogoutProps) {
  const handleSignOut = () => {
    Alert.alert(
      "Sign Out",
      "Are you sure you want to sign out?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Sign Out",
          style: "destructive",
          onPress: () => onSignOut?.(),
        },
      ]
    );
  };

  return (
    <TouchableOpacity
      style={[
        styles.signOutButton,
        { marginBottom: tabBarHeight + verticalScale(42) },
      ]}
      onPress={handleSignOut}
      activeOpacity={0.7}
    >
      <Ionicons
        name="log-out-outline"
        size={moderateScale(18)}
        color="#F5F2F2"
        style={{ marginRight: scale(6) }}
      />
      <Text style={styles.signOutText}>Sign Out</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  signOutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F86F63",
    borderRadius: scale(14),
    paddingVertical: verticalScale(14),
  },

  signOutText: {
    fontSize: moderateScale(15),
    fontWeight: "600",
    color: "#F5F2F2",
  },
});