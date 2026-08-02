import { Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import ProfileHome from "../../../components/profile/profileHome";
import { useProfile } from "../../../hooks/useProfile";

export default function Profile() {
  const { profile, isLoading, error, refetch } = useProfile();
  const insets = useSafeAreaInsets();

  const tabBarHeight =
    Platform.OS === "ios" ? 20 : 80 - insets.bottom;

  const onRefresh = async () => {
    await refetch();
  };

  return (
    <ProfileHome
      name={profile?.name}
      barangay={profile?.barangay}
      avatarUri={profile?.avatarUri}
      isVerified={profile?.isVerified}
      totalKg={profile?.totalKg}
      points={profile?.points}
      isLoading={isLoading}
      error={error}
      onRetry={refetch}

      // New props
      refreshing={isLoading}
      onRefresh={onRefresh}

      tabBarHeight={tabBarHeight}
      onSignOut={() => {
        router.replace("/login" as any);
      }}
    />
  );
}