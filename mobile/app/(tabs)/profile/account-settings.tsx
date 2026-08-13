import { useRouter } from "expo-router";
import AccountSettingsScreen from "../../../components/profile/accountSetting/accountSettingsScreen";
import { useProfile } from "@/hooks/useProfile";
import { isProfileComplete } from "@/utils/profileVerification";

export default function AccountSettingsRoute() {
  const router = useRouter();
  const { state } = useProfile();
  const { profile } = state;

  const isVerified = isProfileComplete({
    name: profile?.name,
    houseNo: profile?.houseNo,
    street: profile?.street,
    barangay: profile?.barangay,
    city: profile?.city,
    province: profile?.stateOrProvince, // or profile?.province
    zipCode: profile?.zipCode,
  });

  return (
    <AccountSettingsScreen
      onBack={() => router.back()}
      name={profile?.name}
      email={profile?.email}
      avatarUrl={profile?.image ?? undefined}
      isVerified={isVerified}
      onEditProfile={() => router.push("/profile/editProfile")}
      onChangePassword={() => router.push("/profile/changePassword")}
      onLinkedAccounts={() => router.push("/profile/linked-accounts")}
    />
  );
}