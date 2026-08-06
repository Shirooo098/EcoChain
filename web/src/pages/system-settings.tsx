import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, Search } from "lucide-react";

import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { authClient } from "@/lib/auth-client";
import { Input } from "@/components/ui/input";
import { ThemeToggle } from "@/components/theme-toggle";

import { GeneralSettingsForm } from "@/components/system-settings/general-settings-form";
import { NotificationPreferences } from "@/components/system-settings/notification-preferences";
import { SecuritySection } from "@/components/system-settings/security-section";
import { DangerZone } from "@/components/system-settings/danger-zone";

import type {
  GeneralSettings,
  NotificationPreferences as NotificationPreferencesType,
} from "@/types/system-settings";

const INITIAL_GENERAL: GeneralSettings = {
  organizationName: "EcoChain",
  contactEmail: "admin@ecochain.ph",
  pointsToPesoRate: 100,
  timezone: "Asia/Manila",
};

const INITIAL_NOTIFICATIONS: NotificationPreferencesType = {
  emailAlerts: true,
  pushNotifications: true,
  lowInventoryAlerts: true,
  weeklyDigest: false,
};

export function SystemSettingsPage() {
  const navigate = useNavigate();
  const [general, setGeneral] = useState(INITIAL_GENERAL);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);

  async function handleSignOut() {
    await authClient.signOut();
    navigate("/login", { replace: true });
  }

  function handleSaveGeneral(next: GeneralSettings) {
    setGeneral(next);
    // Wire to a real settings endpoint once one exists.
    console.log("Save general settings", next);
  }

  function handleSaveNotifications(next: NotificationPreferencesType) {
    setNotifications(next);
    console.log("Save notification preferences", next);
  }

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader />

      <div className="flex items-center justify-between gap-4 border-b bg-card px-6 py-4">
        <h1 className="whitespace-nowrap text-lg font-semibold text-foreground">
          System Settings
        </h1>

        <div className="relative w-full max-w-md">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Search settings..." className="pl-9" />
        </div>

        <button
          type="button"
          className="relative rounded-md p-2 text-muted-foreground hover:bg-accent hover:text-accent-foreground"
          aria-label="Notifications"
        >
          <Bell className="size-4" />
          <span className="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-destructive" />
        </button>
      </div>

      <main className="mx-auto flex max-w-3xl flex-col gap-6 px-6 py-6">
        <section className="flex items-center justify-between rounded-xl border bg-card p-6">
          <div>
            <h2 className="text-base font-semibold text-foreground">Appearance</h2>
            <p className="text-sm text-muted-foreground">
              Switch between light and dark mode.
            </p>
          </div>
          <ThemeToggle />
        </section>

        <GeneralSettingsForm initial={general} onSave={handleSaveGeneral} />
        <NotificationPreferences initial={notifications} onSave={handleSaveNotifications} />
        {/* TODO: replace hardcoded "admin" with the real signed-in user's role once a useAuth()/session hook exposing it is wired in here. */}
        <SecuritySection role="admin" />
        <DangerZone />
      </main>
    </div>
  );
}