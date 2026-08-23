import { Stack } from "expo-router";

export default function AuthLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="login" />
      <Stack.Screen name="sign-up" />
      <Stack.Screen
        name="forgot-password"
        options={{
          // Enters by sliding in from the left (left → right motion).
          // The native stack automatically reverses this on back,
          // so going back slides it back out to the left (right → left).
          animation: "slide_from_left",
        }}
      />
    </Stack>
  );
}