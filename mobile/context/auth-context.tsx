import React, { createContext, useContext } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { authClient, getStoredToken, removeStoredToken, setStoredToken } from "@/lib/auth-client";
import type { User, Session, AuthState } from "@/types/auth";

interface AuthContextType extends AuthState {
<<<<<<< HEAD
=======
  error: string | null;
>>>>>>> origin/feature/mobile
  refetchSession: () => Promise<void>;
  signOut: () => Promise<void>;
  signIn: typeof authClient.signIn;
  signUp: typeof authClient.signUp;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const queryClient = useQueryClient();

<<<<<<< HEAD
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
        await removeStoredToken();
        return null;
=======
  const { data, isLoading, error: queryError, refetch } = useQuery({
    queryKey: ["session"],
    retry: false,
    queryFn: async () => {
      const token = await getStoredToken();
      console.log("[session] token from SecureStore:", token);

      if (!token) {
        console.log("[session] no token — returning null (not logged in)");
        return null;
      }

      try {
  const res = await Promise.race([
    authClient.getSession(),   // ← no fetchOptions/headers needed here anymore
    new Promise<null>((_, reject) =>
      setTimeout(() => reject(new Error("Session request timed out")), 5000)
    ),
  ]);

        console.log("[session] getSession raw result:", JSON.stringify(res));

        if (!res || res.error || !res.data) {
          console.log("[session] treating as invalid — clearing token. res.error:", JSON.stringify((res as any)?.error));
          await removeStoredToken();
          return null;
        }

        const sessionData = res.data as unknown as { user: User; session: Session };
        if (!sessionData.user) {
          console.log("[session] res.data had no user — clearing token");
          await removeStoredToken();
          return null;
        }

        if (sessionData.session?.token && sessionData.session.token !== token) {
          console.log("[session] rotating stored token");
          await setStoredToken(sessionData.session.token);
        }

        console.log("[session] success — user:", sessionData.user?.email);
        return sessionData;
      } catch (err) {
        console.log("[session] getSession THREW:", err);
        throw err;
>>>>>>> origin/feature/mobile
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
<<<<<<< HEAD
        await authClient.signOut({
          fetchOptions: {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        });
=======
         await authClient.signOut();   
>>>>>>> origin/feature/mobile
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
<<<<<<< HEAD
=======
  const error = queryError instanceof Error ? queryError.message : null;
>>>>>>> origin/feature/mobile

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        isLoading,
        isAuthenticated,
<<<<<<< HEAD
=======
        error,
>>>>>>> origin/feature/mobile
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
<<<<<<< HEAD
};
=======
};
>>>>>>> origin/feature/mobile
