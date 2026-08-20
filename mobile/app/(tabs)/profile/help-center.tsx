import { useRouter } from "expo-router";
import HelpCenterScreen from "../../../components/profile/helpSupport/HelpCenterScreen";

export default function HelpCenterRoute() {
  const router = useRouter();

  return (
    <HelpCenterScreen
      onBack={() => router.back()}
      // onContactSupport={() => router.push("/profile/contact-support")}
    />
  );
}