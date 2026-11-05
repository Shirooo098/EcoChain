import React, { useEffect, useState } from "react";
import { useRouter } from "expo-router";
import SecurityScreen from "../../../components/profile/privacySecurity/SecurityScreen";
import {
  fetchSecurityActivity,
  SecurityActivityItem,
} from "../../../lib/security";

export default function SecurityRoute() {
  const router = useRouter();

  const [activity, setActivity] = useState<
    SecurityActivityItem[] | undefined
  >();

  useEffect(() => {
    let cancelled = false;
    fetchSecurityActivity()
      .then((data) => {
        if (!cancelled) setActivity(data.activity);
      })
      .catch((err) => console.error("Failed to load security activity:", err));

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <SecurityScreen onBack={() => router.back()} recentActivity={activity} />
  );
}
