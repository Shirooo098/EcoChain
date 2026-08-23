import React, { useEffect, useState } from "react";
import { useRouter } from "expo-router";
import AboutUsScreen from "../../../components/profile/aboutScreen/AboutUsScreen";
import { fetchAboutStats, AboutStats } from "../../../lib/about";

export default function AboutUsRoute() {
  const router = useRouter();
  const [stats, setStats] = useState<AboutStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    fetchAboutStats()
      .then((data) => {
        if (!cancelled) setStats(data);
      })
      .catch((err) => {
        console.error("Failed to load about stats:", err);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <AboutUsScreen
      onBack={() => router.back()}
      loading={loading}
      residentsCount={stats?.residents ?? 0}
      kiosksCount={stats?.kiosks ?? 1}
      // No weight-tracking data source exists yet — hardcoded until built.
      recycledAmount="0t"
    />
  );
}