import { useMemo, useState, useCallback } from "react";
import { useRouter } from "expo-router";
import { useAuth } from "@/hooks/use-auth";
import { User } from "@/types/auth";

export interface ProfileState {
  profile: User | null;
  isLoading: boolean;
  error: string | null;
  refreshing: boolean;
}

export interface ProfileActions {
  onRefresh: () => Promise<void>;
  onRetry: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onAccountSettings: () => void;
  onPrivacySecurity: () => void;
  onNotifications: () => void;
  onHelpSupport: () => void;
}

export type UseProfileResult = {
  state: ProfileState;
  actions: ProfileActions;
};

export function useProfile(): UseProfileResult {
  const { user, isLoading, error: authError, refetchSession, signOut } = useAuth();
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);

  const profile = useMemo<User | null>(() => {
    if (!user) return null;

    return {
      ...user,
      name: user.name || "Guest",
      image: user.image || null,
      isVerified: Boolean(user.emailVerified || user.phoneNumberVerified || user.isVerified),
      address: {
        ...user.address,
        barangay: user.address?.barangay || "Brgy. Unknown",
      },
    };
  }, [user]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await refetchSession();
    } finally {
      setRefreshing(false);
    }
  }, [refetchSession]);

  const state: ProfileState = {
    profile,
    isLoading: isLoading && !refreshing,
    error: authError,
    refreshing,
  };

  const actions: ProfileActions = {
    onRefresh: handleRefresh,
    onRetry: handleRefresh,
    onSignOut: signOut,
    onAccountSettings: () => router.push("/settings/account" as any),
    onPrivacySecurity: () => router.push("/settings/privacy" as any),
    onNotifications: () => router.push("/settings/notifications" as any),
    onHelpSupport: () => router.push("/support" as any),
  };

  return { state, actions };
}