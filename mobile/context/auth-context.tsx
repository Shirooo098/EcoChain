import React, { createContext, useContext } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { authClient, getStoredToken, removeStoredToken, setStoredToken } from "@/lib/auth-client";
import type { User, Session, AuthState } from "@/types/auth";

interface AuthContextType extends AuthState {
  error: string | null;
  refetchSession: () => Promise<void>;
  signOut: () => Promise<void>;
  signIn: typeof authClient.signIn;
  signUp: typeof authClient.signUp;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const queryClient = useQueryClient();

  const { data, isLoading, error: queryError, refetch } = useQuery({
    queryKey: ["session"],
    retry: false,
    queryFn: async () => {
      const token = await getStoredToken();
      if (!token) {
        // Not logged in — normal state, not an error.
        return null;
      }

      try {
        const res = await Promise.race([
          authClient.getSession({
            fetchOptions: {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            },
          }),
          new Promise<null>((_, reject) =>
            setTimeout(() => reject(new Error("Session request timed out")), 5000)
          ),
        ]);

        if (!res || res.error || !res.data) {
          // Server explicitly says session is invalid — clear token, no error.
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
        // Network/timeout failure — surface as retryable error, keep the token.
        console.error("Session check failed:", err);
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
  const error = queryError instanceof Error ? queryError.message : null;

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        isLoading,
        isAuthenticated,
        error,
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