import { useRouter } from "expo-router";
import PrivacySecurityScreen from "../../../components/profile/privacySecurity/PrivacySecurityScreen";

export default function PrivacySecurityRoute() {
  const router = useRouter();

  return (
    <PrivacySecurityScreen
      onBack={() => router.back()}
      onPrivacySettings={() => router.push("/profile/privacy-settings")}
      onDataPermissions={() => router.push("/profile/data-permissions")}
      onSecurity={() => router.push("/profile/security")}
      onTwoFactor={() => router.push("/profile/two-factor")}
      // onManageDevices={() => router.push("/profile/manage-devices")}
    />
  );
}