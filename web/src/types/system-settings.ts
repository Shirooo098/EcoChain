export interface GeneralSettings {
  organizationName: string;
  contactEmail: string;
  pointsToPesoRate: number;
  timezone: string;
}

export interface MaintenanceSettings {
  maintenanceMode: boolean;
  maintenanceMessage: string;
}

export interface AccessSettings {
  allowPublicRegistration: boolean;
  requireEmailVerification: boolean;
  defaultUserRole: "user" | "moderator" | "admin";
}

export interface KioskSettings {
  kioskDefaultOpenTime: string;
  kioskDefaultCloseTime: string;
  kioskOfflineThresholdMinutes: number;
  defaultAnnouncementSlideDurationSeconds: number;
}

export interface MobileSettings {
  minMobileAppVersion: string;
  lowInventoryThreshold: number;
}

export interface SystemSettingsResponse {
  general: GeneralSettings;
  maintenance: MaintenanceSettings;
  access: AccessSettings;
  kiosk: KioskSettings;
  mobile: MobileSettings;
}