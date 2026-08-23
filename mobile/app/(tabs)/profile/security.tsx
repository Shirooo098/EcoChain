import React, { useEffect, useState } from "react";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import SecurityScreen from "../../../components/profile/privacySecurity/SecurityScreen";
import { fetchSecurityActivity, SecurityActivityItem } from "../../../lib/security";

const CACHE_KEY = "security-activity-cache";

export default function SecurityRoute() {
  const router = useRouter();
  const [activity, setActivity] = useState<SecurityActivityItem[] | undefined>(
    undefined,
  );

  useEffect(() => {
    let cancelled = false;

    // Stale-while-revalidate: paint whatever was cached from the last visit
    // immediately (no spinner, no blank gap), then quietly fetch fresh data
    // in the background and swap it in — and re-cache it — once it arrives.
    // Only the very first-ever visit (empty cache) has to wait on the network.
    AsyncStorage.getItem(CACHE_KEY)
      .then((cached) => {
        if (cancelled || !cached) return;
        try {
          setActivity(JSON.parse(cached));
        } catch {
          // Corrupt cache — ignore and let the live fetch below populate it.
        }
      })
      .catch(() => {});

    fetchSecurityActivity()
      .then((data) => {
        if (cancelled) return;
        setActivity(data.activity);
        AsyncStorage.setItem(CACHE_KEY, JSON.stringify(data.activity)).catch(
          (err) => console.error("Failed to cache security activity:", err),
        );
      })
      .catch((err) => {
        console.error("Failed to load security activity:", err);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <SecurityScreen
      onBack={() => router.back()}
      recentActivity={activity}
      // onBiometricChange={(value) => { /* TODO: persist */ }}
      // onLoginAlertsChange={(value) => { /* TODO: persist */ }}
    />
  );
}