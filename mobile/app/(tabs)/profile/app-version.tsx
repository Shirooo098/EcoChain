import { useRouter } from "expo-router";
import AppVersionScreen from "../../../components/profile/aboutScreen/AppVersionScreen";

export default function AppVersionRoute() {
  const router = useRouter();

  return <AppVersionScreen onBack={() => router.back()} />;
}