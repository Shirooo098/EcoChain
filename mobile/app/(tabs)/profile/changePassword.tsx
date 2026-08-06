// app/(tabs)/profile/changePassword.tsx
import { useRouter } from "expo-router";
import ChangePasswordScreen from "../../../components/profile/accountSetting/changePassword";

export default function ChangePasswordRoute() {
  const router = useRouter();

  return (
    <ChangePasswordScreen
      onBack={() => router.back()}
      onSuccess={() => router.back()}
    />
  );
}