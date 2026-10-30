import { useCallback } from "react";
import { useFocusEffect, useRouter } from "expo-router";
import EditProfileScreen from "../../../components/profile/accountSetting/editProfile";
import { authClient } from "@/lib/auth-client";
import { getStoredToken } from "@/lib/token-store";
import * as FileSystem from "expo-file-system/legacy";

export default function EditProfileRoute() {
  const router = useRouter();
  const { data: session, refetch } = authClient.useSession();
  const user = session?.user as any; // Better Auth's inferred User + additionalFields

  useFocusEffect(
    useCallback(() => {
      refetch();
    }, [refetch]),
  );

  const uploadAvatar = async (
    localUri: string,
    mimeType: string = "image/jpeg",
  ): Promise<string> => {
    const token = await getStoredToken();
    const baseURL = process.env.EXPO_PUBLIC_API_URL || "http://localhost:5000";

    const result = await FileSystem.uploadAsync(
      `${baseURL}/api/upload-avatar`,
      localUri,
      {
        httpMethod: "POST",
        uploadType: FileSystem.FileSystemUploadType.MULTIPART,
        fieldName: "file", // must match upload.single("file") on the backend
        mimeType,
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );

    console.log("[Upload] status:", result.status, "body:", result.body);

    if (result.status < 200 || result.status >= 300) {
      throw new Error(result.body || "Avatar upload failed");
    }

    const parsed = JSON.parse(result.body);

    const url: string | undefined =
      parsed.url ?? parsed.secure_url ?? parsed.data?.url;

    if (!url) {
      throw new Error("Upload succeeded but no image URL was returned");
    }

    return url;
  };

  return (
    <EditProfileScreen
      onBack={() => router.back()}
      name={user?.name}
      email={user?.email}
      username={user?.username}
      phoneNumber={user?.phoneNumber ?? ""}
      phoneNumberVerified={!!user?.phoneNumberVerified}
      houseNo={user?.houseNo}
      street={user?.street}
      barangay={user?.barangay}
      city={user?.city}
      province={user?.stateOrProvince}
      zipCode={user?.zipCode}
      avatarUrl={user?.image ?? undefined}
      onSave={async (data) => {
        try {
          console.log("[EditProfile] Starting profile update");

          let imageUrl: string | undefined;

          if (data.avatarUri) {
            console.log("[EditProfile] Uploading avatar");
            imageUrl = await uploadAvatar(data.avatarUri, data.avatarMimeType);
            console.log("[EditProfile] Avatar uploaded successfully");
          }

          console.log("[EditProfile] Updating user profile");

          const { error } = await authClient.updateUser({
            name: data.name,
            username: data.username,
            houseNo: data.houseNo,
            street: data.street,
            barangay: data.barangay,
            city: data.city,
            stateOrProvince: data.province,
            zipCode: data.zipCode,
            ...(imageUrl ? { image: imageUrl } : {}),
          } as any);

          if (error) {
            console.error("[EditProfile] Better Auth error:", error);
            throw new Error(error.message || "Failed to update profile");
          }

          console.log("[EditProfile] Profile updated successfully");

          await authClient.getSession({ query: { disableCookieCache: true } });
          await refetch();

          router.back();
        } catch (error) {
          console.error("[EditProfile] Save failed:", error);
          throw error;
        }
      }}
    />
  );
}