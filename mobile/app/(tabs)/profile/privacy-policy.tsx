import { useRouter } from "expo-router";
import PrivacyPolicyScreen from "../../../components/profile/aboutScreen/PrivacyPolicyScreen";

export default function PrivacyPolicyRoute() {
  const router = useRouter();

  return <PrivacyPolicyScreen onBack={() => router.back()} />;
}