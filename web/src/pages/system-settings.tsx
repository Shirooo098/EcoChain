import { useEffect, useState } from "react";
import { GeneralSettingsForm } from "@/components/system-settings/general-settings-form";
import { NotificationPreferencesSection } from "@/components/system-settings/notification-preferences";
import { SecuritySection } from "@/components/system-settings/security-section";
import { DangerZone } from "@/components/system-settings/danger-zone";
import { MaintenanceMode } from "@/components/system-settings/maintenance-mode";
import { AccessControl } from "@/components/system-settings/access-control";
import {
  getSystemSettings,
  updateGeneralSettings,
  updateNotificationPreferences,
  updateMaintenanceSettings,
  updateAccessSettings,
} from "@/lib/system-settings-api";
import type {
  GeneralSettings,
  NotificationPreferences,
  MaintenanceSettings,
  AccessSettings,
} from "@/types/system-settings";

export default function SystemSettingsPage() {
  const [general, setGeneral] = useState<GeneralSettings | null>(null);
  const [notifications, setNotifications] = useState<NotificationPreferences | null>(null);
  const [maintenance, setMaintenance] = useState<MaintenanceSettings | null>(null);
  const [access, setAccess] = useState<AccessSettings | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getSystemSettings()
      .then((data) => {
        setGeneral(data.general);
        setNotifications(data.notifications);
        setMaintenance(data.maintenance);
        setAccess(data.access);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading || !general || !notifications || !maintenance || !access) {
    return <div className="p-6 text-sm text-muted-foreground">Loading settings...</div>;
  }

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-foreground">System settings</h1>
        <p className="text-sm text-muted-foreground">
          Manage organization, notification, and security settings.
        </p>
      </div>

      <GeneralSettingsForm
        initial={general}
        onSave={async (values) => {
          await updateGeneralSettings(values);
        }}
      />
      <NotificationPreferencesSection
        initial={notifications}
        onSave={async (values) => {
          await updateNotificationPreferences(values);
        }}
      />
      <MaintenanceMode
        initial={maintenance}
        onSave={async (values) => {
          await updateMaintenanceSettings(values);
        }}
      />
      <AccessControl
        initial={access}
        onSave={async (values) => {
          await updateAccessSettings(values);
        }}
      />
      <SecuritySection role="admin" />
      <DangerZone />
    </div>
  );
}