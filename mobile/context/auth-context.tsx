import React, { createContext, useContext, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { authClient } from "@/lib/auth-client";
import {
  getStoredToken,
  removeStoredToken,
  setStoredToken,
} from "@/lib/token-store";
import type { User, Session, AuthState, MobileAccess } from "@/types/auth";
import { clearUserOffline } from "@/lib/offline-cache";
import { clearCachedDepositPass } from "@/lib/deposit-pass";
import { apiRequest } from "@/lib/client";
import { setPointsBalanceUser } from "@/hooks/usePointsBalance";

interface AuthContextType extends AuthState {
  error: string | null;
  access: MobileAccess | null;
  accessLoading: boolean;
  accessError: string | null;
  refetchSession: () => Promise<void>;
  refetchAccess: () => Promise<void>;
  signOut: () => Promise<void>;
  signIn: typeof authClient.signIn;
  signUp: typeof authClient.signUp;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const queryClient = useQueryClient();

  const {
    data,
    isLoading,
    error: queryError,
    refetch,
  } = useQuery({
    queryKey: ["session"],
    retry: false,
    queryFn: async () => {
      const token = await getStoredToken();

      if (!token) {
        return null;
      }

      try {
        const res = await Promise.race([
          authClient.getSession(), // ← no fetchOptions/headers needed here anymore
          new Promise<null>((_, reject) =>
            setTimeout(
              () => reject(new Error("Session request timed out")),
              5000,
            ),
          ),
        ]);

        if (!res || res.error || !res.data) {
          await removeStoredToken();

          return null;
        }

        const sessionData = res.data as unknown as {
          user: User;
          session: Session;
        };

        if (!sessionData.user) {
          await removeStoredToken();

          return null;
        }

        if (sessionData.session?.token && sessionData.session.token !== token) {
          await setStoredToken(sessionData.session.token);
        }

        return sessionData;
      } catch (err) {
        throw err;
      }
    },
  });

  const refetchSession = async () => {
    await refetch();
  };

  const signOut = async () => {
    try {
      const token = await getStoredToken();

      if (token) {
        await authClient.signOut();
      }
    } catch (e) {
      console.error("Error signing out from server:", e);
    } finally {
      await removeStoredToken();
      await clearUserOffline();
      await clearCachedDepositPass();
      queryClient.setQueryData(["session"], null);
      await refetch();
    }
  };

  const user = data?.user ?? null;
  const session = data?.session ?? null;
  const isAuthenticated = !!user;
  const error = queryError instanceof Error ? queryError.message : null;

  // Follows session state, so it runs on sign-out and when the session query
  // rejects a token. A token expiring mid-use only shows up on the next refetch.
  const userId = user?.id ?? null;

  useEffect(() => {
    setPointsBalanceUser(userId);
  }, [userId]);

  const accessQuery = useQuery({
    queryKey: ["mobile-access", user?.id, session?.token],
    enabled: isAuthenticated,
    retry: false,
    queryFn: () => apiRequest<MobileAccess>("/api/auth/status/me"),
  });

  const refetchAccess = async () => {
    await accessQuery.refetch();
  };

  const refetchSessionAndAccess = async () => {
    await refetch();
    await accessQuery.refetch();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        isLoading,
        isAuthenticated,
        error,
        access: accessQuery.data ?? null,
        accessLoading: isAuthenticated && accessQuery.isLoading,
        accessError: accessQuery.error instanceof Error ? accessQuery.error.message : null,
        refetchSession: refetchSessionAndAccess,
        refetchAccess,
        signOut,
        signIn: authClient.signIn,
        signUp: authClient.signUp,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuthContext = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuthContext must be used within an AuthProvider");
  }

  return context;
};
