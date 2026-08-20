import { useRouter } from "expo-router";
import HelpSupportScreen from "../../../components/profile/helpSupport/HelpSupportScreen";

export default function HelpSupportRoute() {
  const router = useRouter();

  return (
    <HelpSupportScreen
      onBack={() => router.back()}
      onHelpCenter={() => router.push("/profile/help-center")}
      onContactSupport={() => router.push("/profile/contact-support")}
      // onSendFeedback={() => router.push("/profile/send-feedback")}
    />
  );
}