import React, { createContext, useContext } from "react";

type AuthTransitionContextValue = {
  /**
   * Animates the auth stack back down and the welcome screen back into
   * view. Used by the back button on login / sign-up / forgot-password
   * when there's no real navigation history to pop (i.e. the screen was
   * reached directly from the welcome screen via router.replace).
   */
  goBackToWelcome: () => void;
};

const AuthTransitionContext = createContext<AuthTransitionContextValue | null>(
  null,
);

export function AuthTransitionProvider({
  value,
  children,
}: {
  value: AuthTransitionContextValue;
  children: React.ReactNode;
}) {
  return (
    <AuthTransitionContext.Provider value={value}>
      {children}
    </AuthTransitionContext.Provider>
  );
}

export function useAuthTransition(): AuthTransitionContextValue {
  const ctx = useContext(AuthTransitionContext);
  if (!ctx) {
    // Screen isn't mounted inside the welcome/auth overlay (e.g. reached
    // via a deep link) — no-op so callers can safely fall back to
    // router.back() alone.
    return { goBackToWelcome: () => {} };
  }
  return ctx;
}