import { useLocalSearchParams, useRouter } from "expo-router";
import VerifyPhoneScreen from "../../../components/profile/accountSetting/VerifyPhoneScreen";
import { authClient } from "@/lib/auth-client";

export default function VerifyPhoneRoute() {
  const router = useRouter();
  const { phoneNumber } = useLocalSearchParams<{ phoneNumber: string }>();

  return (
    <VerifyPhoneScreen
      onBack={() => router.back()}
      phoneNumber={phoneNumber ?? ""}
      onVerify={async (code) => {
        // NOTE: same caveat as edit-profile.tsx — confirm this method name
        // against your installed better-auth version.
        const { error } = await authClient.phoneNumber.verify({
          phoneNumber,
          code,
        });

        if (error) {
          throw new Error(error.message || "Invalid or expired code.");
        }

        // Successfully verified — phoneNumberVerified is now true on the
        // server. Go back twice: past this OTP screen and past Edit Profile,
        // landing on Account Settings with fresh data.
        router.back();
        router.back();
      }}
      onResend={async () => {
        const { error } = await authClient.phoneNumber.sendOtp({
          phoneNumber,
        });

        if (error) {
          throw new Error(error.message || "Couldn't resend the code.");
        }
      }}
    />
  );
}