import React from "react";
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
  );
}