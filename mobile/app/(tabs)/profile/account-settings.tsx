import { useRouter } from "expo-router";
import AccountSettingsScreen from "../../../components/profile/accountSetting/accountSettingsScreen";
import { useProfile } from "@/hooks/useProfile";

export default function AccountSettingsRoute() {
  const router = useRouter();
  const { state } = useProfile();
  const { profile } = state;

  return (
    <AccountSettingsScreen
      onBack={() => router.back()}
      name={profile?.name}
      email={profile?.email}
      avatarUrl={profile?.image ?? undefined}
      isVerified={profile?.isVerified}
      onEditProfile={() => router.push("/profile/editProfile")}
      onChangePassword={() => router.push("/profile/changePassword")}
    />
  );
}