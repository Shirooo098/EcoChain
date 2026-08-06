import { useCallback } from "react";
import { useFocusEffect, useRouter } from "expo-router";
import EditProfileScreen from "../../../components/profile/accountSetting/editProfile";
import { authClient, getStoredToken } from "@/lib/auth-client";

export default function EditProfileRoute() {
  const router = useRouter();
  const { data: session, refetch } = authClient.useSession();
  const user = session?.user as any; // Better Auth's inferred User + additionalFields

  // Re-fetch the session every time this screen comes into focus (e.g.
  // navigating here from Account Settings), so the form always shows the
  // latest saved data instead of a stale cached session.
  useFocusEffect(
    useCallback(() => {
      refetch();
    }, [refetch])
  );

  const uploadAvatar = async (localUri: string): Promise<string> => {
  const token = await getStoredToken();
  const baseURL = process.env.EXPO_PUBLIC_API_URL || "http://localhost:5000";

  const formData = new FormData();
  formData.append("file", {
    uri: localUri,
    name: "avatar.jpg",
    type: "image/jpeg",
  } as any);

  const res = await fetch(`${baseURL}/api/upload-avatar`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      // Do NOT set Content-Type manually — RN sets the multipart boundary itself
    },
    body: formData,
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    console.log("Upload failed:", res.status, text); // <-- new line
    throw new Error(text || "Avatar upload failed"); // <-- changed
  }

  const { url } = await res.json();
  return url as string;
};

  return (
    <EditProfileScreen
      onBack={() => router.back()}
      name={user?.name}
      email={user?.email} // fixed, read-only — never sent back in onSave
      username={user?.username}
      houseNo={user?.houseNo}
      street={user?.street}
      barangay={user?.barangay}
      city={user?.city}
      province={user?.stateOrProvince}
      zipCode={user?.zipCode}
      avatarUrl={user?.image ?? undefined}
      onSave={async (data) => {
        let imageUrl: string | undefined;

        if (data.avatarUri) {
          imageUrl = await uploadAvatar(data.avatarUri);
        }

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
          // email intentionally omitted — Better Auth's updateUser doesn't
          // change email through this call anyway; it needs its own
          // verified-email-change flow if you ever want that.
        } as any);

        if (error) {
          throw new Error(error.message || "Failed to update profile");
        }

        // refresh the session so Account Settings shows the new data immediately
        await refetch();
      }}
    />
  );
}