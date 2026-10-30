import { useState } from "react";
import { Search } from "lucide-react";

import { Input } from "@/components/ui/input";
import { ThemeToggle } from "@/components/theme-toggle";
import { useAuthContext } from "@/context/auth-context";

import { GeneralSettingsForm } from "@/components/system-settings/general-settings-form";
import { NotificationPreferences } from "@/components/system-settings/notification-preferences";
import { SecuritySection } from "@/components/system-settings/security-section";
import { DangerZone } from "@/components/system-settings/danger-zone";

import type {
  GeneralSettings,
  NotificationPreferences as NotificationPreferencesType,
} from "@/types/system-settings";
import { PageShell } from "@/components/layout/page-shell";

const INITIAL_GENERAL: GeneralSettings = {
  organizationName: "EcoLekta",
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

// Demo only: General and Notifications have no endpoint yet, so saves stay in local state.
export function SystemSettingsPage() {
  const { user } = useAuthContext();
  const [general, setGeneral] = useState(INITIAL_GENERAL);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [query, setQuery] = useState("");

  const sections = [
    {
      keywords: "appearance theme dark light mode",
      node: (
        <section className="flex items-center justify-between rounded-xl border bg-card p-6">
          <div>
            <h2 className="text-base font-semibold text-foreground">
              Appearance
            </h2>
            <p className="text-sm text-muted-foreground">
              Switch between light and dark mode.
            </p>
          </div>
          <ThemeToggle />
        </section>
      ),
    },
    {
      keywords: "general organization name contact email points peso rate timezone",
      node: <GeneralSettingsForm initial={general} onSave={setGeneral} />,
    },
    {
      keywords: "notifications email alerts push inventory weekly digest",
      node: <NotificationPreferences initial={notifications} onSave={setNotifications} />,
    },
    {
      keywords: "security sessions role sign out devices",
      node: <SecuritySection role={user?.role ?? "unknown"} />,
    },
    { keywords: "danger zone reset demo data", node: <DangerZone /> },
  ];

  const needle = query.trim().toLowerCase();
  const matches = (keywords: string) => keywords.includes(needle);

  return (
    <PageShell
      title="System Settings"
      description="Configure appearance, organization details, notifications, and security."
      width="narrow"
      actions={
        <div className="relative w-full sm:w-72">
          <Search aria-hidden="true" className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            aria-label="Search settings"
            placeholder="Search settings..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9"
          />
        </div>
      }
    >
      {/* hide rather than unmount, so unsaved form edits survive a search */}
      {sections.map((section) => (
        <div key={section.keywords} hidden={!matches(section.keywords)}>
          {section.node}
        </div>
      ))}
      {!sections.some((section) => matches(section.keywords)) && (
        <p role="status" className="text-sm text-muted-foreground">
          No settings match "{query.trim()}".
        </p>
      )}
    </PageShell>
  );
}
