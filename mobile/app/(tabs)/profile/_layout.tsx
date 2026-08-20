import { Stack } from "expo-router";

export default function ProfileLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="account-settings" />
      <Stack.Screen name="editProfile" />
      <Stack.Screen name="changePassword" />
      <Stack.Screen name="linked-accounts" />
      <Stack.Screen name="about" />
      <Stack.Screen name="terms" />
      <Stack.Screen name="privacy-policy" />
      <Stack.Screen name="app-version" />
      <Stack.Screen name="about-us" />
      <Stack.Screen name="privacy-security" />
      <Stack.Screen name="data-permissions" />
      <Stack.Screen name="privacy-settings" />
      <Stack.Screen name="security" />
      <Stack.Screen name="two-factor" />
      <Stack.Screen name="help-support" />
    </Stack>
  );
}