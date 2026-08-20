import { useRouter } from "expo-router";
import ContactSupportScreen, {
  ContactSupportSubmission,
} from "../../../components/profile/helpSupport/ContactSupportScreen";

export default function ContactSupportRoute() {
  const router = useRouter();

  return (
    <ContactSupportScreen
      onBack={() => router.back()}
      // onOpenLiveChat={() => { /* TODO: open chat widget/screen */ }}
      // onAttachFile={async () => { /* TODO: launch image picker, return uri */ }}
      onSubmit={async (data: ContactSupportSubmission) => {
        // TODO: POST to a support-tickets endpoint once one exists.
        console.log("Support request submitted:", data);
        router.back();
      }}
    />
  );
}