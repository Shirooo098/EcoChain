import { useRouter } from "expo-router";
import TermsAndConditionsScreen from "../../../components/profile/aboutScreen/TermsAndConditionsScreen";

export default function TermsRoute() {
  const router = useRouter();

  return <TermsAndConditionsScreen onBack={() => router.back()} />;
}