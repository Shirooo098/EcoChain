import { Alert } from "react-native";
import { useRouter } from "expo-router";

import ContactSupportScreen, {
  type ContactSupportSubmission,
} from "../../../components/profile/helpSupport/ContactSupportScreen";
import { submitSupportTicket } from "../../../lib/support";

export default function ContactSupportRoute() {
  const router = useRouter();

  return (
    <ContactSupportScreen
      onBack={() => router.back()}
      onSubmit={async (data: ContactSupportSubmission) => {
        if (!data.problemType) return;

        try {
          await submitSupportTicket({
            problemType: data.problemType,
            message: data.message,
          });
          Alert.alert(
            "Ticket submitted",
            "Our team will reply to your email within one business day.",
          );
          router.replace("/profile/support-tickets");
        } catch (error) {
          Alert.alert(
            "Couldn't submit ticket",
            error instanceof Error ? error.message : "Please try again.",
          );
        }
      }}
    />
  );
}
