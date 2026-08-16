export interface GeneralSettings {
  organizationName: string;
  contactEmail: string;
  pointsToPesoRate: number;
  timezone: string;
}

export interface NotificationPreferences {
  emailAlerts: boolean;
  pushNotifications: boolean;
  lowInventoryAlerts: boolean;
  weeklyDigest: boolean;
}

export interface SecuritySessionInfo {
  role: "user" | "moderator" | "admin";
}

export interface MaintenanceSettings {
  maintenanceMode: boolean;
  maintenanceMessage: string;
}

export interface AccessSettings {
  allowPublicRegistration: boolean;
  requireEmailVerification: boolean;
  defaultUserRole: string;
  sessionIdleTimeoutMinutes: number;
  adminIpWhitelist: string[];
}

export interface SystemSettingsResponse {
  general: GeneralSettings;
  notifications: NotificationPreferences;
  maintenance: MaintenanceSettings;
  access: AccessSettings;
}