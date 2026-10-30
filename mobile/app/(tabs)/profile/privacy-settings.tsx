import React, { useEffect, useState } from "react";
import { useRouter } from "expo-router";
import PrivacySettingsScreen from "../../../components/profile/privacySecurity/PrivacySettingsScreen";
import {
  fetchPrivacySettings,
  updatePrivacySettings,
  PrivacySettings,
} from "../../../lib/privacySettings";

export default function PrivacySettingsRoute() {
  const router = useRouter();
  const [settings, setSettings] = useState<PrivacySettings | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchPrivacySettings()
      .then((data) => {
        if (!cancelled) setSettings(data);
      })
      .catch((err) => console.error("Failed to load privacy settings:", err));

    return () => {
      cancelled = true;
    };
  }, []);

  const handleSave = async (next: PrivacySettings) => {
    try {
      await updatePrivacySettings(next);
      router.back();
    } catch (err) {
      console.error("Failed to save privacy settings:", err);
    }
  };

  return (
    <PrivacySettingsScreen
      onBack={() => router.back()}
      initialVisibility={settings?.visibility}
      onSave={handleSave}
    />
  );
}