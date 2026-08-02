import React from "react";
import { Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import ProfileHome from "../../../components/profile/profileHome";
import { useProfile } from "@/hooks/useProfile";

export default function Profile() {
  const { state, actions } = useProfile();
  const insets = useSafeAreaInsets();

  const tabBarHeight = Platform.OS === "ios" ? 20 : 80 - insets.bottom;

  return (
    <ProfileHome
      state={state}
      actions={actions}
      tabBarHeight={tabBarHeight}
    />
  );
}