import React, { useCallback, useEffect, useState } from "react";
import { router } from "expo-router";
import LinkedAccountsScreen from "../../../components/profile/accountSetting/linkedAccounts";
import { useProfile } from "@/hooks/useProfile";
import { authClient } from "@/lib/auth-client"; // ← adjust this path if your project names it differently

export default function LinkedAccountsRoute() {
  const { state } = useProfile();
  const email = state.profile?.email ?? "";

  const [googleConnected, setGoogleConnected] = useState(false);
  const [googleEmail, setGoogleEmail] = useState<string | undefined>();
  const [loading, setLoading] = useState(true);
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadAccounts = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const { data } = await authClient.listAccounts();
      const googleAccount = data?.find((a: any) => a.provider === "google");
      setGoogleConnected(!!googleAccount);
      // Better-Auth's listAccounts response shape can vary by version — if
      // it doesn't include the linked email directly, fall back to the
      // user's primary email since Google accounts are usually the same one.
      setGoogleEmail(googleAccount?.accountId ?? email);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load linked accounts.");
    } finally {
      setLoading(false);
    }
  }, [email]);

  useEffect(() => {
    loadAccounts();
  }, [loadAccounts]);

  const handleConnect = async () => {
    setConnecting(true);
    setError(null);

    try {
      await authClient.linkSocial({
        provider: "google",
        callbackURL: "/profile/linked-accounts", // return here after OAuth completes
      });
      await loadAccounts();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to connect Google.");
    } finally {
      setConnecting(false);
    }
  };

  const handleDisconnect = async () => {
    setConnecting(true);
    setError(null);

    try {
      await authClient.unlinkAccount({ providerId: "google" });
      await loadAccounts();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to disconnect Google.");
    } finally {
      setConnecting(false);
    }
  };

  return (
    <LinkedAccountsScreen
      onBack={() => router.back()}
      primaryEmail={email}
      googleConnected={googleConnected}
      googleEmail={googleEmail}
      onConnectGoogle={handleConnect}
      onDisconnectGoogle={handleDisconnect}
      connecting={connecting}
      loading={loading}
      error={error}
    />
  );
}