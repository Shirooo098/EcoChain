import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, Alert } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { apiRequest } from "@/lib/client";
import { completeProfileSchema } from "@/utils/validation";
import { useAuth } from "@/hooks/use-auth";

export default function CompleteProfile() {
  const router = useRouter();
  const { refetchSession } = useAuth();
  const { termsVersion: routeTermsVersion } = useLocalSearchParams<{
    termsVersion?: string;
  }>();
  const termsVersion = routeTermsVersion ?? "2026-01";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    const input = completeProfileSchema.safeParse({
      name,
      email,
      password,
      confirmPassword,
      termsAccepted: accepted,
      termsVersion,
    });
    if (!input.success)
      return Alert.alert(
        "Incomplete profile",
        "Enter valid details and accept the Terms.",
      );
    setBusy(true);
    try {
      await apiRequest("/api/v1/user/registration/complete", {
        method: "POST",
        body: JSON.stringify({
          ...input.data,
        }),
      });
      await refetchSession();
      router.replace("/(tabs)/home" as any);
    } catch (error: any) {
      Alert.alert("Unable to finish profile", error?.message ?? "Try again.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <View className="flex-1 justify-center px-6 bg-gray-50">
      <Text className="text-3xl font-bold text-primary mb-2">
        Finish your profile
      </Text>
      <TextInput
        className="bg-white border border-gray-300 rounded-xl p-4 mb-3"
        placeholder="Name"
        value={name}
        onChangeText={setName}
      />
      <TextInput
        className="bg-white border border-gray-300 rounded-xl p-4 mb-3"
        placeholder="Email"
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        className="bg-white border border-gray-300 rounded-xl p-4 mb-3"
        placeholder="Password"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />
      <TextInput
        className="bg-white border border-gray-300 rounded-xl p-4 mb-4"
        placeholder="Confirm password"
        secureTextEntry
        value={confirmPassword}
        onChangeText={setConfirmPassword}
      />
      <TouchableOpacity className="mb-5" onPress={() => setAccepted((v) => !v)}>
        <Text>
          {accepted ? "☑" : "☐"} I accept the Terms and Privacy Policy
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        className="bg-primary p-4 rounded-xl items-center"
        onPress={submit}
        disabled={busy}
      >
        <Text className="text-white font-bold">
          {busy ? "Saving…" : "Complete profile"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}
