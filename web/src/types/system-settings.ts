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
