import { useCallback } from "react";
import { useFocusEffect, useRouter } from "expo-router";
import EditProfileScreen from "../../../components/profile/accountSetting/editProfile";
import { authClient, getStoredToken } from "@/lib/auth-client";

export default function EditProfileRoute() {
  const router = useRouter();
  const { data: session, refetch } = authClient.useSession();
  const user = session?.user as any; // Better Auth's inferred User + additionalFields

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
      },
      body: formData,
    });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      console.log("Upload failed:", res.status, text);
      throw new Error(text || "Avatar upload failed");
    }

    const { url } = await res.json();
    return url as string;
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
        let imageUrl: string | undefined;

        if (data.avatarUri) {
          imageUrl = await uploadAvatar(data.avatarUri);
        }

        // Everything except phoneNumber goes through the normal profile
        // update — phoneNumber is deliberately excluded here because
        // updateUser() would just overwrite the column directly, leaving
        // phoneNumberVerified stuck on "true" for a number that was never
        // actually verified.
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
          throw new Error(error.message || "Failed to update profile");
        }

        const previousPhone = (user?.phoneNumber ?? "").trim();
        const newPhone = data.phoneNumber.trim();
        const phoneChanged = newPhone.length > 0 && newPhone !== previousPhone;

        await refetch();

        if (phoneChanged) {
          // NOTE: verify the exact method name/shape against your installed
          // better-auth version — this matches the commonly documented
          // phoneNumber plugin client API, but plugin client APIs have
          // changed across versions.
          const { error: otpError } = await authClient.phoneNumber.sendOtp({
            phoneNumber: newPhone,
          });

          if (otpError) {
            throw new Error(
              otpError.message || "Failed to send verification code.",
            );
          }

          // Hand off to a dedicated OTP-entry screen rather than trying to
          // collect the code inline here — router.back() below would
          // otherwise dismiss this screen before the code is entered.
          router.push({
            pathname: "/profile/verify-phone",
            params: { phoneNumber: newPhone },
          });
          return;
        }

        router.back();
      }}
    />
  );
}