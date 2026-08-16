import { useRouter } from "expo-router";
import TwoFactorScreen from "../../../components/profile/privacySecurity/TwoFactorScreen";
import { useProfile } from "@/hooks/useProfile";

export default function TwoFactorRoute() {
  const router = useRouter();
  const { state } = useProfile();
  const { profile } = state;

  return (
    <TwoFactorScreen
      onBack={() => router.back()}
      phoneNumber={profile?.phoneNumber ?? undefined}
      // onSmsChange={(value) => { /* TODO: persist */ }}
      // onSetUpAuthenticator={() => router.push("/profile/authenticator-setup")}
      // onGenerateBackupCodes={() => router.push("/profile/backup-codes")}
    />
  );
}