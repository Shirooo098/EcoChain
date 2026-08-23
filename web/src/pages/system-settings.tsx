import { useEffect, useState } from "react";
import { GeneralSettingsForm } from "@/components/system-settings/general-settings-form";
import { MaintenanceMode } from "@/components/system-settings/maintenance-mode";
import { AccessControl } from "@/components/system-settings/access-control";
import { KioskOperations } from "@/components/system-settings/kiosk-operations";
import { MobileAppSettings } from "@/components/system-settings/mobile-app-settings";
import {
  getSystemSettings,
  updateGeneralSettings,
  updateMaintenanceSettings,
  updateAccessSettings,
  updateKioskSettings,
  updateMobileSettings,
} from "@/lib/system-settings-api";
import type {
  GeneralSettings,
  MaintenanceSettings,
  AccessSettings,
  KioskSettings,
  MobileSettings,
} from "@/types/system-settings";

export default function SystemSettingsPage() {
  const [general, setGeneral] = useState<GeneralSettings | null>(null);
  const [maintenance, setMaintenance] = useState<MaintenanceSettings | null>(null);
  const [access, setAccess] = useState<AccessSettings | null>(null);
  const [kiosk, setKiosk] = useState<KioskSettings | null>(null);
  const [mobile, setMobile] = useState<MobileSettings | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getSystemSettings()
      .then((data) => {
        setGeneral(data.general);
        setMaintenance(data.maintenance);
        setAccess(data.access);
        setKiosk(data.kiosk);
        setMobile(data.mobile);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading || !general || !maintenance || !access || !kiosk || !mobile) {
    return <div className="p-6 text-sm text-muted-foreground">Loading settings...</div>;
  }

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-foreground">System settings</h1>
        <p className="text-sm text-muted-foreground">
          Controls for the mobile app and kiosk network.
        </p>
      </div>

      <GeneralSettingsForm
        initial={general}
        onSave={async (values) => {
          await updateGeneralSettings(values);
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
      <KioskOperations
        initial={kiosk}
        onSave={async (values) => {
          await updateKioskSettings(values);
        }}
      />
      <MobileAppSettings
        initial={mobile}
        onSave={async (values) => {
          await updateMobileSettings(values);
        }}
      />
    </div>
  );
}