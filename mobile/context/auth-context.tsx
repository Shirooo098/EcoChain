import React, { createContext, useContext } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { authClient, getStoredToken, removeStoredToken, setStoredToken } from "@/lib/auth-client";
import type { User, Session, AuthState } from "@/types/auth";

interface AuthContextType extends AuthState {
  refetchSession: () => Promise<void>;
  signOut: () => Promise<void>;
  signIn: typeof authClient.signIn;
  signUp: typeof authClient.signUp;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const queryClient = useQueryClient();

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["session"],
    queryFn: async () => {
      const token = await getStoredToken();
      if (!token) {
        return null;
      }
      try {
        const res = await authClient.getSession({
          fetchOptions: {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        });
        if (res?.error || !res?.data) {
          await removeStoredToken();
          return null;
        }
        const sessionData = res.data as unknown as { user: User; session: Session };
        if (!sessionData.user) {
          await removeStoredToken();
          return null;
        }
        if (sessionData.session?.token && sessionData.session.token !== token) {
          await setStoredToken(sessionData.session.token);
        }
        return sessionData;
      } catch (err) {
        // ADR-0003 recovery on network/server session revocation or failure
        await removeStoredToken();
        return null;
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
        await authClient.signOut({
          fetchOptions: {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        });
      }
    } catch (e) {
      console.error("Error signing out from server:", e);
    } finally {
      await removeStoredToken();
      queryClient.setQueryData(["session"], null);
      await refetch();
    }
  };

  const user = data?.user ?? null;
  const session = data?.session ?? null;
  const isAuthenticated = !!user;

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        isLoading,
        isAuthenticated,
        refetchSession,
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
