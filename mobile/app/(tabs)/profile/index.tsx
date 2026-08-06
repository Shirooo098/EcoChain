import React from "react";
<<<<<<< HEAD
import { View, Text, TouchableOpacity } from "react-native";
import { useAuth } from "@/hooks/use-auth";

export default function Profile() {
  const { user, signOut } = useAuth();

  return (
    <View className="flex-1 justify-center items-center bg-white px-6">
      <Text className="text-3xl font-bold text-primary">
        Welcome to EcoChain
      </Text>
      <Text className="mt-2 text-lg text-gray-600 mb-6">
        Profile Screen {user?.email ? `(${user.email})` : ""}
      </Text>
      <TouchableOpacity
        className="bg-red-500 px-8 py-3 rounded-xl shadow-sm"
        onPress={() => signOut()}
      >
        <Text className="text-white font-bold text-base">Sign Out</Text>
      </TouchableOpacity>
    </View>
=======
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
>>>>>>> origin/feature/mobile
  );
}