import { Alert } from "react-native";
import { useRouter } from "expo-router";

import ContactSupportScreen, {
  type ContactSupportSubmission,
} from "../../../components/profile/helpSupport/ContactSupportScreen";

export default function ContactSupportRoute() {
  const router = useRouter();

  return (
    <ContactSupportScreen
      onBack={() => router.back()}
      onSubmit={async (data: ContactSupportSubmission) => {
        console.log("Support request (development only):", data);

        Alert.alert(
          "Development Mode",
          "Support ticket submission is not available yet.",
        );
      }}
    />
  );
}