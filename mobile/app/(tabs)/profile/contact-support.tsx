import { useRef } from "react";
import { Alert } from "react-native";
import { useRouter } from "expo-router";
import * as ImagePicker from "expo-image-picker";

import ContactSupportScreen, {
  type ContactSupportSubmission,
} from "../../../components/profile/helpSupport/ContactSupportScreen";
import { submitSupportTicket } from "../../../lib/support";

const MAX_ATTACHMENT_BYTES = 5 * 1024 * 1024;

export default function ContactSupportRoute() {
  const router = useRouter();
  // The form only tracks the URI; keep the picked MIME type for the upload.
  const pickedMime = useRef("image/jpeg");

  const pickAttachment = async (): Promise<string | undefined> => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (status !== "granted") {
        Alert.alert(
          "Permission needed",
          "Please allow photo library access to attach a screenshot.",
        );

        return undefined;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        quality: 0.8,
      });

      const asset = result.canceled ? undefined : result.assets?.[0];

      if (!asset?.uri) return undefined;

      // fileSize isn't always available; the backend enforces the limit too.
      if (asset.fileSize && asset.fileSize > MAX_ATTACHMENT_BYTES) {
        Alert.alert("Image too large", "Please choose an image under 5 MB.");

        return undefined;
      }

      pickedMime.current = asset.mimeType ?? "image/jpeg";

      return asset.uri;
    } catch (err) {
      console.error("[ContactSupport] Pick image failed:", err);
      Alert.alert(
        "Couldn't open photos",
        "Something went wrong while opening your photo library. Please try again.",
      );

      return undefined;
    }
  };

  return (
    <ContactSupportScreen
      onBack={() => router.back()}
      onAttachFile={pickAttachment}
      onSubmit={async (data: ContactSupportSubmission) => {
        // The form disables submit until a Problem Type is chosen.
        if (!data.problemType) throw new Error("Support ticket submitted without a problem type");

        try {
          await submitSupportTicket({
            problemType: data.problemType,
            message: data.message,
            attachment: data.attachmentUri
              ? { uri: data.attachmentUri, mimeType: pickedMime.current }
              : undefined,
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
